# Chat App

A real-time chat app: people sign in, talk in public **Channels** and private **Direct messages**, and react to,
edit or delete their **Messages**.

## Areas

**Auth**:
How a person signs in (Google, email and password, or as a **Guest**) and out.
_Avoid_: login, accounts

**Conversations**:
Which **Conversation** is open, and the lists of **Channels** and **Direct messages** to pick from.
_Avoid_: rooms (for the Area), navigation

**Messages**:
Everything inside an open **Conversation**: its **Messages**, **Reactions**, **Typing indicator** and sending.
_Avoid_: chat (for the Area)

## Language

**Conversation**:
The one place messages are read and sent, either a **Channel** or a **Direct message**.
_Avoid_: chat, thread, active chat

**Channel**:
A public **Conversation** from a fixed list, readable by every signed-in person, **Guests** included.
_Avoid_: room (the code and database still say `room`)

**Direct message**:
A private **Conversation** between exactly two people, open only to its two members.
_Avoid_: DM thread, private chat

**Message**:
Text, an image or both, sent to a **Conversation** by its author, who alone may edit or delete it.
_Avoid_: post, chat message

**Reaction**:
An emoji a person puts on a **Message**; each person has at most one of each emoji on it.
_Avoid_: like, emoji vote

**Typing indicator**:
The note under a **Conversation** of who is typing in it right now.
_Avoid_: presence (a separate, planned idea)

**Guest**:
A person signed in anonymously, who may read **Channels** but not write to them.
_Avoid_: anonymous user, visitor
