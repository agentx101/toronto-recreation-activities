alter table public.portal_analytics_events
  drop constraint if exists portal_analytics_events_event_name_check;

alter table public.portal_analytics_events
  add constraint portal_analytics_events_event_name_check check (event_name in (
    'page_view', 'scope_changed', 'activity_filter_changed',
    'registration_date_filter_changed', 'search_started', 'search_completed',
    'contact_prompt_opened', 'contact_prompt_skipped', 'contact_submitted',
    'contact_submit_failed', 'contact_link_clicked'
  ));
