import { ActionIcon, Alert, Button, Card, Checkbox, Group, Stack, Text, Title } from '@mantine/core';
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconGripVertical } from '@tabler/icons-react';
import { useState } from 'react';
import { useTemplate } from '../../templates/useTemplates';
import { SECTION_LABELS } from '../../templates/templateHelpers';
import { invitationService, type InvitationDto } from '../../../services/invitation.service';
import type { SectionKey } from '../../../services/template.service';
import { saveErrorMessage } from '../invitationHelpers';
import type { SectionProps } from './shared';

type RowProps = {
  id: SectionKey;
  checked: boolean;
  onToggle: () => void;
};

// Một dòng phần của thiệp. Chỉ icon tay nắm mới kéo được, checkbox vẫn bấm bình thường.
function SortableRow({ id, checked, onToggle }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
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
      <Group wrap="nowrap" gap="sm">
        <ActionIcon
          ref={setActivatorNodeRef}
          variant="subtle"
          color="gray"
          aria-label={`Kéo ${SECTION_LABELS[id]}`}
          style={{ cursor: 'grab', touchAction: 'none' }}
          {...attributes}
          {...listeners}
        >
          <IconGripVertical size={18} />
        </ActionIcon>
        <Checkbox
          color="pink"
          label={SECTION_LABELS[id]}
          checked={checked}
          onChange={onToggle}
          styles={{ label: { color: checked ? undefined : 'gray' } }}
        />
      </Group>
    </div>
  );
}

export function SectionsSection({ invitation, etag, onChanged }: SectionProps) {
  const { data: template, loading } = useTemplate(invitation.template_key);
  const saved: SectionKey[] = invitation.content.appearance?.sections ?? [];
  // Thứ tự của tất cả phần: phần đã lưu trước, phần mẫu có nhưng chưa lưu nối sau
  const [order, setOrder] = useState<SectionKey[]>(saved);
  // Các phần đang hiển thị (bỏ tick là ẩn)
  const [shown, setShown] = useState<SectionKey[]>(saved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const allowed: SectionKey[] = template?.manifest.sections ?? [];
  const rows: SectionKey[] = [...order, ...allowed.filter((s) => !order.includes(s))];
  const chosen = rows.filter((s) => shown.includes(s));

  const dirty = JSON.stringify(chosen) !== JSON.stringify(saved);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const toggle = (s: SectionKey) => {
    setDone(false);
    setShown((xs) => (xs.includes(s) ? xs.filter((x) => x !== s) : [...xs, s]));
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = rows.indexOf(active.id as SectionKey);
    const to = rows.indexOf(over.id as SectionKey);
    if (from < 0 || to < 0) return;
    setDone(false);
    setOrder(arrayMove(rows, from, to));
  };

  const save = async (next: InvitationDto['content']['appearance']['sections']) => {
    setSaving(true);
    setError(null);
    setDone(false);
    try {
      // Chỉ gửi sections; các trường còn lại của appearance (palette, font, nền) được giữ nguyên
      await invitationService.update(invitation.id, { content: { appearance: { sections: next } } }, etag);
      setDone(true);
      await onChanged();
    } catch (err) {
      setError(saveErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading && !template) return <Text c="dimmed" fz="sm">Đang tải danh sách phần của mẫu...</Text>;

  return (
    <Stack gap="md">
      <Title order={3}>Các phần của thiệp</Title>
      {error && <Alert color="red">{error}</Alert>}
      {done && !dirty && <Alert color="green">Đã lưu.</Alert>}

      <Card withBorder radius="md" padding="md">
        <Stack gap="sm">
          <Text fw={600}>Kéo để đổi thứ tự, bỏ tick để ẩn</Text>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={rows} strategy={verticalListSortingStrategy}>
              {rows.map((s) => (
                <SortableRow key={s} id={s} checked={shown.includes(s)} onToggle={() => toggle(s)} />
              ))}
            </SortableContext>
          </DndContext>
          {chosen.length === 0 && <Text c="dimmed" fz="sm">Chưa có phần nào được hiển thị.</Text>}
        </Stack>
      </Card>

      <Group justify="flex-end">
        <Button color="pink" radius="md" loading={saving} disabled={!dirty || saving} onClick={() => void save(chosen)}>
          Lưu các phần của thiệp
        </Button>
      </Group>
    </Stack>
  );
}
