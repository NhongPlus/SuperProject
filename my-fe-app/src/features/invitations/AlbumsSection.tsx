import { ActionIcon, Alert, Button, Card, FileButton, Group, Modal, Select, SimpleGrid, Stack, Text, TextInput, Title } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useRef, useState } from 'react';
import { useTemplate } from '../templates/useTemplates';
import { albumService, type AlbumDto } from '../../services/album.service';
import { getErrorMessage } from '../../services/http';
import type { InvitationDto } from '../../services/invitation.service';
import { mediaService, uploadMedia, type MediaDto } from '../../services/media.service';
import { useAlbums } from './useAlbums';
import { useMedia } from './useMedia';
import styles from './AlbumFolder.module.css';

// Giá trị đại diện cho "chưa xếp album"
const NONE = '__none__';

function messageOf(err: unknown): string {
  if (err instanceof Error) return err.message;
  return getErrorMessage(err) ?? 'Có lỗi xảy ra, thử lại sau.';
}

// Ô sửa tên album đang mở. Dùng key theo id album để form reset khi đổi album.
function AlbumEditor({
  album,
  disabled,
  onRename,
  onDelete,
}: {
  album: AlbumDto;
  disabled: boolean;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(album.title);
  const trimmed = title.trim();
  const changed = trimmed !== '' && trimmed !== album.title;

  return (
    <Group align="flex-end">
      <TextInput
        label="Tên album"
        maxLength={120}
        value={title}
        onChange={(e) => setTitle(e.currentTarget.value)}
        style={{ flex: 1 }}
      />
      <Button variant="light" color="pink" disabled={!changed || disabled} onClick={() => onRename(trimmed)}>
        Đổi tên
      </Button>
      <Button variant="subtle" color="red" disabled={disabled} onClick={onDelete}>
        Xóa album
      </Button>
    </Group>
  );
}

// Thẻ folder: bấm để mở album, nhấp đúp vào tên để đổi tên (nếu có onRename)
function FolderCard({
  title,
  count,
  onOpen,
  onRename,
}: {
  title: string;
  count: number;
  onOpen: () => void;
  onRename?: (title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  // Chờ một lúc trước khi mở, để nhấp đúp không bị coi là mở rồi mới đổi tên
  const timer = useRef<number | null>(null);
  const cancelled = useRef(false);

  const handleClick = () => {
    if (editing) return;
    timer.current = window.setTimeout(() => {
      timer.current = null;
      onOpen();
    }, 250);
  };

  const handleDoubleClick = () => {
    if (!onRename) return;
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    cancelled.current = false;
    setDraft(title);
    setEditing(true);
  };

  const finish = () => {
    setEditing(false);
    const next = draft.trim();
    if (!cancelled.current && onRename && next && next !== title) onRename(next);
  };

  return (
    <div
      className={styles.folder}
      role="button"
      tabIndex={0}
      aria-label={`Mở ${title}`}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <span className={styles.back} />
      <span className={styles.tab} />
      <span className={styles.front}>
        {editing ? (
          <input
            autoFocus
            className={styles.renameInput}
            value={draft}
            maxLength={120}
            aria-label="Tên album"
            onChange={(e) => setDraft(e.currentTarget.value)}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            onBlur={finish}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
              if (e.key === 'Escape') {
                cancelled.current = true;
                e.currentTarget.blur();
              }
            }}
          />
        ) : (
          <span className={styles.title}>{title}</span>
        )}
        <span className={styles.count}>{count} ảnh</span>
      </span>
    </div>
  );
}

type ItemProps = {
  media: MediaDto;
  albumOptions: { value: string; label: string }[];
  disabled: boolean;
  onMove: (target: string) => void;
  onRemove: () => void;
};

// Một ảnh trong lưới. Kéo bằng chính ảnh; nút xóa nằm trên góc ảnh.
function SortableGalleryImage({ media, albumOptions, disabled, onMove, onRemove }: ItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: media.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1 : undefined,
        position: 'relative',
      }}
    >
      <Card withBorder radius="md" padding={4}>
        <Stack gap={4}>
          <div style={{ position: 'relative' }}>
            <div
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              style={{ cursor: disabled ? 'default' : 'grab', touchAction: 'none' }}
            >
              <img
                src={media.url}
                alt={media.original_filename ?? 'Ảnh'}
                draggable={false}
                style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 6, display: 'block' }}
              />
            </div>
            <ActionIcon
              size="sm"
              variant="filled"
              color="red"
              radius="xl"
              aria-label="Xóa ảnh"
              disabled={disabled}
              onClick={onRemove}
              style={{ position: 'absolute', top: 4, right: 4 }}
            >
              <IconTrash size={14} />
            </ActionIcon>
          </div>
          <Select
            size="xs"
            data={albumOptions}
            value={media.album_id ?? NONE}
            onChange={(v) => onMove(v ?? NONE)}
            allowDeselect={false}
            disabled={disabled}
          />
        </Stack>
      </Card>
    </div>
  );
}

type Props = { invitation: InvitationDto };

export function AlbumsSection({ invitation }: Props) {
  const { media, error: mediaError, reload: reloadMedia } = useMedia(invitation.id);
  const { albums, error: albumsError, reload: reloadAlbums } = useAlbums(invitation.id);
  const { data: template } = useTemplate(invitation.template_key);

  // Folder đang mở trong modal: NONE, id album, hoặc null khi đóng
  const [openId, setOpenId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  // Thứ tự ảnh đang kéo, giữ tới khi server trả thứ tự mới để lưới không bị giật
  const [dragIds, setDragIds] = useState<string[] | null>(null);

  const limit = template?.manifest.max_gallery_images;

  // Thư viện: mọi ảnh không phải ảnh bìa, ảnh chú rể, ảnh cô dâu
  const slotIds = [
    invitation.cover_media_id,
    invitation.groom_photo_media_id,
    invitation.bride_photo_media_id,
  ].filter((id): id is string => !!id);
  const gallery = media.filter((m) => m.mime_type.startsWith('image/') && !slotIds.includes(m.id));
  const full = limit !== undefined && gallery.length >= limit;

  const albumId = openId === null || openId === NONE ? null : openId;
  const current: AlbumDto | null = albums.find((a) => a.id === openId) ?? null;
  // Album đang mở đã bị xóa thì đóng modal
  const isOpen = openId !== null && (openId === NONE || current !== null);
  const folderTitle = current ? current.title : 'Chưa xếp album';
  const shown: MediaDto[] = gallery.filter((m) => m.album_id === albumId);
  const countOf = (id: string | null) => gallery.filter((m) => m.album_id === id).length;

  const albumOptions = [
    { value: NONE, label: 'Chưa xếp album' },
    ...albums.map((a) => ({ value: a.id, label: a.title })),
  ];

  // Chạy một thao tác rồi tải lại ảnh và album
  const runAction = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    setActionError(null);
    try {
      await fn();
      await Promise.all([reloadMedia(), reloadAlbums()]);
    } catch (err) {
      setActionError(messageOf(err));
    } finally {
      setBusy(null);
    }
  };

  const createAlbum = () => {
    const title = newTitle.trim();
    if (!title) return;
    void runAction('create-album', async () => {
      const { data } = await albumService.create(invitation.id, title);
      setNewTitle('');
      setOpenId(data.id);
    });
  };

  const renameAlbum = (album: AlbumDto, title: string) =>
    void runAction('rename', () => albumService.update(invitation.id, album.id, { title }));

  const deleteAlbum = (album: AlbumDto) => {
    if (!window.confirm(`Xóa album "${album.title}"?`)) return;
    void runAction('delete-album', async () => {
      await albumService.remove(invitation.id, album.id);
      setOpenId(null);
    });
  };

  const uploadFiles = (files: File[]) => {
    // Không vượt quá số ảnh tối đa của mẫu
    const room = limit === undefined ? files.length : Math.max(0, limit - gallery.length);
    const picked = files.slice(0, room);
    if (picked.length === 0) return;

    void runAction('upload', async () => {
      for (const file of picked) await uploadMedia(invitation.id, file, albumId);
    });
  };

  const moveTo = (m: MediaDto, target: string) =>
    void runAction(`move-${m.id}`, () =>
      mediaService.move(invitation.id, m.id, target === NONE ? null : target),
    );

  const removePhoto = (m: MediaDto) => {
    if (!window.confirm('Xóa ảnh này?')) return;
    void runAction('remove-photo', () => mediaService.remove(invitation.id, m.id));
  };

  const disabled = busy !== null;

  const displayed: MediaDto[] = dragIds
    ? dragIds.map((id) => shown.find((x) => x.id === id)).filter((x): x is MediaDto => !!x)
    : shown;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Kéo ảnh trong album đang mở. Thứ tự toàn thư viện giữ nguyên, chỉ đổi vị trí của các ảnh đang hiển thị.
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id || disabled) return;
    const ids = displayed.map((x) => x.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;

    const newIds = arrayMove(ids, from, to);
    const shownSet = new Set(ids);
    const allIds = media.filter((x) => x.mime_type.startsWith('image/')).map((x) => x.id);
    let k = 0;
    const order = allIds.map((id) => (shownSet.has(id) ? (newIds[k++] as string) : id));

    setDragIds(newIds);
    void runAction('reorder', () => mediaService.reorder(invitation.id, order)).finally(() => setDragIds(null));
  };

  const actionAlert = actionError && <Alert color="red">{actionError}</Alert>;

  return (
    <Stack gap="md">
      <Title order={3}>Album ảnh</Title>

      {!!mediaError && <Alert color="red">{getErrorMessage(mediaError)}</Alert>}
      {!!albumsError && <Alert color="red">{getErrorMessage(albumsError)}</Alert>}
      {!isOpen && actionAlert}

      <Group align="flex-end">
        <TextInput
          label="Album mới"
          placeholder="Ví dụ: Lễ ăn hỏi"
          maxLength={120}
          value={newTitle}
          onChange={(e) => setNewTitle(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button
          color="pink"
          variant="light"
          loading={busy === 'create-album'}
          disabled={!newTitle.trim() || disabled}
          onClick={createAlbum}
        >
          Tạo album
        </Button>
      </Group>

      <Text fz="sm" c="dimmed">
        {limit !== undefined ? `Thư viện: ${gallery.length} / ${limit} ảnh` : `Thư viện: ${gallery.length} ảnh`}
      </Text>

      <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
        <FolderCard title="Chưa xếp album" count={countOf(null)} onOpen={() => setOpenId(NONE)} />
        {albums.map((a) => (
          <FolderCard
            key={a.id}
            title={a.title}
            count={countOf(a.id)}
            onOpen={() => setOpenId(a.id)}
            onRename={(title) => renameAlbum(a, title)}
          />
        ))}
      </SimpleGrid>

      <Modal
        opened={isOpen}
        onClose={() => setOpenId(null)}
        title={folderTitle}
        size="xl"
        centered
        overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}
      >
        <Stack gap="md">
          {actionAlert}

          {current && (
            <AlbumEditor
              key={current.id}
              album={current}
              disabled={disabled}
              onRename={(title) => renameAlbum(current, title)}
              onDelete={() => deleteAlbum(current)}
            />
          )}

          <Group justify="space-between" align="center">
            <FileButton multiple accept="image/*" onChange={uploadFiles} disabled={full || disabled}>
              {(props) => (
                <Button
                  {...props}
                  variant="light"
                  color="pink"
                  loading={busy === 'upload'}
                  disabled={full || disabled}
                >
                  Tải ảnh vào {folderTitle}
                </Button>
              )}
            </FileButton>
            <Text fz="sm" c="dimmed">
              {shown.length} ảnh
            </Text>
          </Group>
          {full && (
            <Text fz="sm" c="dimmed">
              Đã đạt tối đa số ảnh của mẫu này.
            </Text>
          )}

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={displayed.map((x) => x.id)} strategy={rectSortingStrategy}>
              <SimpleGrid cols={{ base: 3, sm: 4, md: 5 }} spacing="xs">
                {displayed.map((m) => (
                  <SortableGalleryImage
                    key={m.id}
                    media={m}
                    albumOptions={albumOptions}
                    disabled={disabled}
                    onMove={(target) => moveTo(m, target)}
                    onRemove={() => removePhoto(m)}
                  />
                ))}
              </SimpleGrid>
            </SortableContext>
          </DndContext>

          {shown.length === 0 && (
            <Text c="dimmed" fz="sm">
              Chưa có ảnh nào ở đây.
            </Text>
          )}
          {shown.length > 1 && (
            <Text fz="xs" c="dimmed">
              Kéo ảnh để đổi thứ tự.
            </Text>
          )}
        </Stack>
      </Modal>
    </Stack>
  );
}
