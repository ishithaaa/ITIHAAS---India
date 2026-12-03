create table if not exists public.chat_conversations (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    title text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
    id uuid primary key default gen_random_uuid(),
    conversation_id uuid not null
        references public.chat_conversations(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    role text not null check (role in ('user', 'assistant')),
    content text not null,
    created_at timestamptz not null default now()
);

create index if not exists chat_conversations_user_updated_idx
    on public.chat_conversations (user_id, updated_at desc);

create index if not exists chat_messages_conversation_created_idx
    on public.chat_messages (conversation_id, created_at);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;

grant select, insert, update, delete
    on public.chat_conversations to authenticated;
grant select, insert, update, delete
    on public.chat_messages to authenticated;

drop policy if exists "Users manage own chat conversations"
    on public.chat_conversations;
create policy "Users manage own chat conversations"
    on public.chat_conversations
    for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own chat messages"
    on public.chat_messages;
create policy "Users manage own chat messages"
    on public.chat_messages
    for all
    to authenticated
    using (
        (select auth.uid()) = user_id
        and exists (
            select 1
            from public.chat_conversations as conversation
            where conversation.id = chat_messages.conversation_id
              and conversation.user_id = (select auth.uid())
        )
    )
    with check (
        (select auth.uid()) = user_id
        and exists (
            select 1
            from public.chat_conversations as conversation
            where conversation.id = chat_messages.conversation_id
              and conversation.user_id = (select auth.uid())
        )
    );
