-- Keep source IDs after document removal so an incomplete turn can never be reused.
create table rag_chat_sources (
    chat_id bigint not null references rag_chats on delete cascade,
    document_id bigint not null,
    primary key(chat_id, document_id)
);
