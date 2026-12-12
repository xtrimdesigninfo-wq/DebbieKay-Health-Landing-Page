import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  AudienceItem,
  BenefitItem,
  FaqItem,
  LandingData,
  OutcomeItem,
  SiteContent,
  TestimonialItem,
} from '../types/content';
import { DEFAULT_CONTENT, DEFAULT_SITE_CONTENT } from './defaultContent';

function mergeSiteContent(row: Partial<SiteContent> | null): SiteContent {
  if (!row) return DEFAULT_SITE_CONTENT;
  return {
    ...DEFAULT_SITE_CONTENT,
    ...row,
    ctas: {
      heroCta: row.ctas?.heroCta ?? DEFAULT_SITE_CONTENT.ctas.heroCta,
      stickyCta: row.ctas?.stickyCta ?? DEFAULT_SITE_CONTENT.ctas.stickyCta,
      finalCta: row.ctas?.finalCta ?? DEFAULT_SITE_CONTENT.ctas.finalCta,
    },
    sections_visible: {
      ...DEFAULT_SITE_CONTENT.sections_visible,
      ...(row.sections_visible || {}),
    },
  };
}

export async function fetchLandingData(): Promise<LandingData> {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_CONTENT;
  }

  try {
    const [siteRes, audienceRes, outcomesRes, benefitsRes, testimonialsRes, faqsRes] =
      await Promise.all([
        supabase.from('site_content').select('*').eq('id', 1).maybeSingle(),
        supabase.from('audience_items').select('*').order('order_index', { ascending: true }),
        supabase.from('outcomes').select('*').order('order_index', { ascending: true }),
        supabase.from('benefits').select('*').order('order_index', { ascending: true }),
        supabase.from('testimonials').select('*').order('order_index', { ascending: true }),
        supabase.from('faqs').select('*').order('order_index', { ascending: true }),
      ]);

    if (siteRes.error || !siteRes.data) {
      return DEFAULT_CONTENT;
    }

    return {
      siteContent: mergeSiteContent(siteRes.data as Partial<SiteContent>),
      audienceItems: (audienceRes.data as AudienceItem[] | null) ?? DEFAULT_CONTENT.audienceItems,
      outcomes: (outcomesRes.data as OutcomeItem[] | null) ?? DEFAULT_CONTENT.outcomes,
      benefits: (benefitsRes.data as BenefitItem[] | null) ?? DEFAULT_CONTENT.benefits,
      testimonials: (testimonialsRes.data as TestimonialItem[] | null) ?? [],
      faqs: (faqsRes.data as FaqItem[] | null) ?? DEFAULT_CONTENT.faqs,
      source: 'supabase',
    };
  } catch {
    return DEFAULT_CONTENT;
  }
}

export async function checkIsAdmin(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return false;
  return data.user_id === userId;
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const payload = {
    id: 1,
    announcement: content.announcement,
    badge: content.badge,
    title: content.title,
    headline: content.headline,
    subheadline: content.subheadline,
    event_datetime: content.event_datetime,
    venue_text: content.venue_text,
    price_text: content.price_text,
    about_text: content.about_text,
    host_name: content.host_name,
    host_bio: content.host_bio,
    host_followers: content.host_followers,
    hero_image_url: content.hero_image_url,
    host_image_url: content.host_image_url,
    video_url: content.video_url,
    final_headline: content.final_headline,
    final_text: content.final_text,
    ended_text: content.ended_text,
    footer_disclaimer: content.footer_disclaimer,
    ctas: content.ctas,
    tiktok_url: content.tiktok_url,
    sections_visible: content.sections_visible,
  };

  const { data, error } = await supabase
    .from('site_content')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mergeSiteContent(data as Partial<SiteContent>);
}

export type ListTableName = 'audience_items' | 'outcomes' | 'benefits' | 'testimonials' | 'faqs';

export async function upsertListItem<T extends { id?: string; order_index: number }>(
  table: ListTableName,
  item: Omit<T, 'id'> & { id?: string }
): Promise<T> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const isTempId = !item.id || item.id.startsWith('default-') || item.id.startsWith('temp-');
  const { id, ...rest } = item;

  if (isTempId) {
    const { data, error } = await supabase.from(table).insert(rest).select().single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  const { data, error } = await supabase
    .from(table)
    .update(rest)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as T;
}

export async function deleteListItem(table: ListTableName, id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (id.startsWith('default-') || id.startsWith('temp-')) return;
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function updateListOrder(
  table: ListTableName,
  orderedItems: Array<{ id: string; order_index: number }>
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const updates = orderedItems
    .filter((item) => !item.id.startsWith('default-') && !item.id.startsWith('temp-'))
    .map((item) =>
      supabase!.from(table).update({ order_index: item.order_index }).eq('id', item.id)
    );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
}

export function extractMediaStoragePath(publicUrl: string): string | null {
  if (!publicUrl) return null;
  const marker = '/storage/v1/object/public/media/';
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
}

export async function deleteMediaFromStorage(publicUrl: string): Promise<void> {
  if (!supabase) return;
  const path = extractMediaStoragePath(publicUrl);
  if (!path) return;
  await supabase.storage.from('media').remove([path]);
}

export async function uploadMediaToStorage(
  file: File,
  folder: 'hero' | 'host' | 'testimonials' | 'video',
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  onProgress?.(20);

  const { error } = await supabase.storage.from('media').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });

  if (error) {
    throw new Error(error.message);
  }

  onProgress?.(90);

  const { data } = supabase.storage.from('media').getPublicUrl(filePath);
  onProgress?.(100);
  return data.publicUrl;
}

export async function loadDefaultContentIntoSupabase(): Promise<LandingData> {
  if (!supabase) throw new Error('Supabase is not configured.');

  // 1. Upsert site_content
  await saveSiteContent(DEFAULT_SITE_CONTENT);

  // 2. Replace list tables cleanly
  const listTables: ListTableName[] = [
    'audience_items',
    'outcomes',
    'benefits',
    'testimonials',
    'faqs',
  ];

  await Promise.all(
    listTables.map((t) => supabase!.from(t).delete().neq('order_index', -999999))
  );

  const [audRes, outRes, benRes, tesRes, faqRes] = await Promise.all([
    supabase
      .from('audience_items')
      .insert(DEFAULT_CONTENT.audienceItems.map(({ text, order_index }) => ({ text, order_index })))
      .select()
      .order('order_index', { ascending: true }),
    supabase
      .from('outcomes')
      .insert(DEFAULT_CONTENT.outcomes.map(({ text, order_index }) => ({ text, order_index })))
      .select()
      .order('order_index', { ascending: true }),
    supabase
      .from('benefits')
      .insert(
        DEFAULT_CONTENT.benefits.map(({ title, description, icon, order_index }) => ({
          title,
          description,
          icon,
          order_index,
        }))
      )
      .select()
      .order('order_index', { ascending: true }),
    supabase
      .from('testimonials')
      .insert(
        DEFAULT_CONTENT.testimonials.map(({ name, text, image_url, order_index }) => ({
          name,
          text,
          image_url,
          order_index,
        }))
      )
      .select()
      .order('order_index', { ascending: true }),
    supabase
      .from('faqs')
      .insert(
        DEFAULT_CONTENT.faqs.map(({ question, answer, order_index }) => ({
          question,
          answer,
          order_index,
        }))
      )
      .select()
      .order('order_index', { ascending: true }),
  ]);

  if (audRes.error || outRes.error || benRes.error || tesRes.error || faqRes.error) {
    throw new Error(
      audRes.error?.message ||
        outRes.error?.message ||
        benRes.error?.message ||
        tesRes.error?.message ||
        faqRes.error?.message ||
        'Failed to restore default content.'
    );
  }

  return {
    siteContent: DEFAULT_SITE_CONTENT,
    audienceItems: (audRes.data as AudienceItem[]) || [],
    outcomes: (outRes.data as OutcomeItem[]) || [],
    benefits: (benRes.data as BenefitItem[]) || [],
    testimonials: (tesRes.data as TestimonialItem[]) || [],
    faqs: (faqRes.data as FaqItem[]) || [],
    source: 'supabase',
  };
}
