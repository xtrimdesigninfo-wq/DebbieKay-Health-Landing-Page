import { useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Save, Trash2 } from 'lucide-react';
import {
  deleteListItem,
  deleteMediaFromStorage,
  ListTableName,
  updateListOrder,
  uploadMediaToStorage,
  upsertListItem,
} from '../../data/contentService';
import {
  AudienceItem,
  BenefitItem,
  FaqItem,
  OutcomeItem,
  TestimonialItem,
} from '../../types/content';
import { compressImageClientSide, validateImageFile } from '../../utils/imageCompress';
import { sanitizeHttpsUrl } from '../../utils/security';
import { BENEFIT_ICON_OPTIONS } from '../landing/BenefitIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface SimpleTextEditorProps {
  title: string;
  subtitle: string;
  table: 'audience_items' | 'outcomes';
  items: (AudienceItem | OutcomeItem)[];
  onChange: (items: (AudienceItem | OutcomeItem)[]) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function SimpleTextListEditor({
  title,
  subtitle,
  table,
  items,
  onChange,
  onToast,
}: SimpleTextEditorProps) {
  const [newText, setNewText] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AudienceItem | OutcomeItem | null>(null);

  const handleAdd = async () => {
    const trimmed = newText.trim();
    if (!trimmed) {
      onToast('Please enter text before adding.', 'error');
      return;
    }
    setSavingId('new');
    try {
      const created = await upsertListItem<AudienceItem>(table, {
        text: trimmed,
        order_index: items.length,
      });
      onChange([...items, created]);
      setNewText('');
      onToast('Item added and saved.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to add item.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveItem = async (item: AudienceItem | OutcomeItem) => {
    if (!item.text.trim()) {
      onToast('Text cannot be empty.', 'error');
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await upsertListItem<AudienceItem>(table, item);
      onChange(items.map((x) => (x.id === item.id ? saved : x)));
      onToast('Changes saved.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save item.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((item, idx) => ({ ...item, order_index: idx }));
    onChange(updated);
    try {
      await updateListOrder(table, updated);
      onToast('Order updated.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update order.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSavingId(deleteTarget.id);
    try {
      await deleteListItem(table, deleteTarget.id);
      const remaining = items
        .filter((x) => x.id !== deleteTarget.id)
        .map((x, idx) => ({ ...x, order_index: idx }));
      onChange(remaining);
      await updateListOrder(table, remaining);
      setDeleteTarget(null);
      onToast('Item deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete item.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">{title}</h2>
        <p className="text-sm text-[#475569] mt-1">{subtitle}</p>
      </div>

      {/* Add new */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a new item..."
          aria-label="New item text"
          className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={savingId === 'new'}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{savingId === 'new' ? 'Adding...' : 'Add Item'}</span>
        </button>
      </div>

      {/* Existing items */}
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <span className="text-xs font-semibold text-[#1D4ED8] tabular-nums w-6 shrink-0">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <input
              type="text"
              value={item.text}
              onChange={(e) =>
                onChange(items.map((x) => (x.id === item.id ? { ...x, text: e.target.value } : x)))
              }
              aria-label={`Item ${idx + 1}`}
              className="flex-1 min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                aria-label={`Move item ${idx + 1} up`}
                className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label={`Move item ${idx + 1} down`}
                className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleSaveItem(item)}
                disabled={savingId === item.id}
                aria-label={`Save item ${idx + 1}`}
                className="min-h-[40px] px-3.5 rounded-full bg-[#EEF4FF] hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{savingId === item.id ? 'Saving' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                aria-label={`Delete item ${idx + 1}`}
                className="w-10 h-10 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-[#475569]">
            No items yet. Add one above.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete item?"
        message="This removes the item from the live landing page immediately."
        confirmLabel="Delete"
        destructive
        busy={Boolean(savingId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

interface BenefitsEditorProps {
  items: BenefitItem[];
  onChange: (items: BenefitItem[]) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function BenefitsEditor({ items, onChange, onToast }: BenefitsEditorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<string>('Heart');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BenefitItem | null>(null);

  const handleAdd = async () => {
    if (!title.trim() || !description.trim()) {
      onToast('Please enter both a benefit title and description.', 'error');
      return;
    }
    setSavingId('new');
    try {
      const created = await upsertListItem<BenefitItem>('benefits', {
        title: title.trim(),
        description: description.trim(),
        icon,
        order_index: items.length,
      });
      onChange([...items, created]);
      setTitle('');
      setDescription('');
      onToast('Benefit added.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to add benefit.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleSave = async (item: BenefitItem) => {
    if (!item.title.trim() || !item.description.trim()) {
      onToast('Title and description cannot be empty.', 'error');
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await upsertListItem<BenefitItem>('benefits', item);
      onChange(items.map((x) => (x.id === item.id ? saved : x)));
      onToast('Benefit saved.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save benefit.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((x, idx) => ({ ...x, order_index: idx }));
    onChange(updated);
    try {
      await updateListOrder('benefits', updated);
      onToast('Order updated.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to reorder.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSavingId(deleteTarget.id);
    try {
      await deleteListItem('benefits', deleteTarget.id);
      const remaining = items
        .filter((x) => x.id !== deleteTarget.id)
        .map((x, idx) => ({ ...x, order_index: idx }));
      onChange(remaining);
      await updateListOrder('benefits', remaining);
      setDeleteTarget(null);
      onToast('Benefit deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">Benefits</h2>
        <p className="text-sm text-[#475569] mt-1">
          Edit the benefit cards shown on the landing page.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Benefit title"
            aria-label="New benefit title"
            className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
          />
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            aria-label="New benefit icon"
            className="min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-[#0F172A] bg-white"
          >
            {BENEFIT_ICON_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                Icon: {opt}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            aria-label="New benefit description"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={savingId === 'new'}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Benefit</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={item.title}
                onChange={(e) =>
                  onChange(
                    items.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x))
                  )
                }
                aria-label={`Benefit ${idx + 1} title`}
                className="sm:col-span-2 min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm font-semibold text-[#0F172A]"
              />
              <select
                value={item.icon}
                onChange={(e) =>
                  onChange(
                    items.map((x) => (x.id === item.id ? { ...x, icon: e.target.value } : x))
                  )
                }
                aria-label={`Benefit ${idx + 1} icon`}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm text-[#0F172A] bg-white"
              >
                {BENEFIT_ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              <input
                type="text"
                value={item.description}
                onChange={(e) =>
                  onChange(
                    items.map((x) =>
                      x.id === item.id ? { ...x, description: e.target.value } : x
                    )
                  )
                }
                aria-label={`Benefit ${idx + 1} description`}
                className="flex-1 min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm text-[#475569]"
              />
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move benefit ${idx + 1} up`}
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label={`Move benefit ${idx + 1} down`}
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(item)}
                  disabled={savingId === item.id}
                  className="min-h-[40px] px-3.5 rounded-full bg-[#EEF4FF] hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete benefit ${item.title}`}
                  className="w-10 h-10 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete benefit?"
        message={`Delete "${deleteTarget?.title ?? ''}" from the benefits section?`}
        confirmLabel="Delete"
        destructive
        busy={Boolean(savingId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

interface TestimonialsEditorProps {
  items: TestimonialItem[];
  onChange: (items: TestimonialItem[]) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function TestimonialsEditor({ items, onChange, onToast }: TestimonialsEditorProps) {
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null);

  const handleUploadScreenshot = async (file: File, targetId: string | 'new') => {
    const err = validateImageFile(file);
    if (err) {
      onToast(err, 'error');
      return;
    }
    setUploadingId(targetId);
    try {
      const compressed = await compressImageClientSide(file);
      const url = await uploadMediaToStorage(compressed, 'testimonials');
      if (targetId === 'new') {
        setImageUrl(url);
      } else {
        const existing = items.find((x) => x.id === targetId);
        if (existing?.image_url) {
          await deleteMediaFromStorage(existing.image_url);
        }
        onChange(items.map((x) => (x.id === targetId ? { ...x, image_url: url } : x)));
      }
      onToast('Screenshot uploaded.');
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Upload failed.', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleAdd = async () => {
    if (!name.trim() || !text.trim()) {
      onToast('Please enter both a name/initials and testimonial text.', 'error');
      return;
    }
    setSavingId('new');
    try {
      const created = await upsertListItem<TestimonialItem>('testimonials', {
        name: name.trim(),
        text: text.trim(),
        image_url: sanitizeHttpsUrl(imageUrl),
        order_index: items.length,
      });
      onChange([...items, created]);
      setName('');
      setText('');
      setImageUrl('');
      onToast('Testimonial added.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to add testimonial.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleSave = async (item: TestimonialItem) => {
    if (!item.name.trim() || !item.text.trim()) {
      onToast('Name and comment cannot be empty.', 'error');
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await upsertListItem<TestimonialItem>('testimonials', {
        ...item,
        image_url: sanitizeHttpsUrl(item.image_url),
      });
      onChange(items.map((x) => (x.id === item.id ? saved : x)));
      onToast('Testimonial saved.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((x, idx) => ({ ...x, order_index: idx }));
    onChange(updated);
    try {
      await updateListOrder('testimonials', updated);
      onToast('Order updated.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to reorder.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSavingId(deleteTarget.id);
    try {
      if (deleteTarget.image_url) {
        await deleteMediaFromStorage(deleteTarget.image_url);
      }
      await deleteListItem('testimonials', deleteTarget.id);
      const remaining = items
        .filter((x) => x.id !== deleteTarget.id)
        .map((x, idx) => ({ ...x, order_index: idx }));
      onChange(remaining);
      await updateListOrder('testimonials', remaining);
      setDeleteTarget(null);
      onToast('Testimonial deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">Testimonials</h2>
        <p className="text-sm text-[#475569] mt-1">
          Add real comments from women in your community. While empty, this section stays hidden on
          the live page.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="First name or initials (e.g. Amina O.)"
          aria-label="Testimonial author name"
          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
        />
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Their exact comment..."
          aria-label="Testimonial comment"
          className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-slate-300 text-sm font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer">
            <ImagePlus className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <span>
              {uploadingId === 'new'
                ? 'Uploading screenshot...'
                : imageUrl
                ? 'Screenshot attached'
                : 'Optional screenshot'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadScreenshot(file, 'new');
              }}
            />
          </label>

          <button
            type="button"
            onClick={handleAdd}
            disabled={savingId === 'new'}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Testimonial</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <input
              type="text"
              value={item.name}
              onChange={(e) =>
                onChange(items.map((x) => (x.id === item.id ? { ...x, name: e.target.value } : x)))
              }
              aria-label={`Testimonial ${idx + 1} name`}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm font-semibold text-[#0F172A]"
            />
            <textarea
              rows={2}
              value={item.text}
              onChange={(e) =>
                onChange(items.map((x) => (x.id === item.id ? { ...x, text: e.target.value } : x)))
              }
              aria-label={`Testimonial ${idx + 1} text`}
              className="w-full p-3 rounded-xl border border-slate-200 text-sm text-[#475569]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-full border border-slate-200 text-xs font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                <span>
                  {uploadingId === item.id
                    ? 'Uploading...'
                    : item.image_url
                    ? 'Replace screenshot'
                    : 'Upload screenshot'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadScreenshot(file, item.id);
                  }}
                />
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move testimonial ${idx + 1} up`}
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label={`Move testimonial ${idx + 1} down`}
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(item)}
                  disabled={savingId === item.id}
                  className="min-h-[40px] px-3.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete testimonial from ${item.name}`}
                  className="w-10 h-10 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-[#475569]">
            No testimonials added yet. The testimonials section is hidden on the live page.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete testimonial?"
        message="This will permanently remove this testimonial and any attached screenshot."
        confirmLabel="Delete"
        destructive
        busy={Boolean(savingId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

interface FaqEditorProps {
  items: FaqItem[];
  onChange: (items: FaqItem[]) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function FaqEditor({ items, onChange, onToast }: FaqEditorProps) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FaqItem | null>(null);

  const handleAdd = async () => {
    if (!question.trim() || !answer.trim()) {
      onToast('Please enter both a question and answer.', 'error');
      return;
    }
    setSavingId('new');
    try {
      const created = await upsertListItem<FaqItem>('faqs', {
        question: question.trim(),
        answer: answer.trim(),
        order_index: items.length,
      });
      onChange([...items, created]);
      setQuestion('');
      setAnswer('');
      onToast('FAQ added.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to add FAQ.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleSave = async (item: FaqItem) => {
    if (!item.question.trim() || !item.answer.trim()) {
      onToast('Question and answer cannot be empty.', 'error');
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await upsertListItem<FaqItem>('faqs', item);
      onChange(items.map((x) => (x.id === item.id ? saved : x)));
      onToast('FAQ saved.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save FAQ.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((x, idx) => ({ ...x, order_index: idx }));
    onChange(updated);
    try {
      await updateListOrder('faqs', updated);
      onToast('Order updated.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to reorder.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSavingId(deleteTarget.id);
    try {
      await deleteListItem('faqs', deleteTarget.id);
      const remaining = items
        .filter((x) => x.id !== deleteTarget.id)
        .map((x, idx) => ({ ...x, order_index: idx }));
      onChange(remaining);
      await updateListOrder('faqs', remaining);
      setDeleteTarget(null);
      onToast('FAQ deleted.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete FAQ.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">FAQ</h2>
        <p className="text-sm text-[#475569] mt-1">
          Manage the frequently asked questions accordion.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Question..."
          aria-label="New FAQ question"
          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
        />
        <textarea
          rows={2}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Answer..."
          aria-label="New FAQ answer"
          className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleAdd}
            disabled={savingId === 'new'}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <input
              type="text"
              value={item.question}
              onChange={(e) =>
                onChange(
                  items.map((x) => (x.id === item.id ? { ...x, question: e.target.value } : x))
                )
              }
              aria-label={`FAQ ${idx + 1} question`}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm font-semibold text-[#0F172A]"
            />
            <textarea
              rows={2}
              value={item.answer}
              onChange={(e) =>
                onChange(
                  items.map((x) => (x.id === item.id ? { ...x, answer: e.target.value } : x))
                )
              }
              aria-label={`FAQ ${idx + 1} answer`}
              className="w-full p-3 rounded-xl border border-slate-200 text-sm text-[#475569]"
            />
            <div className="flex justify-end items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                aria-label={`Move FAQ ${idx + 1} up`}
                className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label={`Move FAQ ${idx + 1} down`}
                className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#475569] disabled:opacity-35 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleSave(item)}
                disabled={savingId === item.id}
                className="min-h-[40px] px-3.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                aria-label={`Delete FAQ ${idx + 1}`}
                className="w-10 h-10 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ?"
        message="This will permanently remove this question from the FAQ accordion."
        confirmLabel="Delete"
        destructive
        busy={Boolean(savingId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export type { ListTableName };
