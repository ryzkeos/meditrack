# MediTrack

A medication presentation system where every slide links to the next.

## About

MediTrack stores medicines as slides inside categories, like a slide deck. Each category is a doubly linked list: every slide knows the slide before it and the slide after it, and the category keeps a head and a tail pointer. The chain is drawn under the slide so you can see the nodes, the pointers and the null ends.

Admins can add, edit, delete and reorder slides, then save the whole chain in one step. They can also add, edit and delete categories. Viewers can browse every category, search, open the slide viewer and run a full screen presentation, but they cannot change anything. The backend enforces this, not only the screen.

Every account has a profile with a photo, name, email, phone, short bio and password change.

## Usage

1. Sign in, or create a free viewer account on the register page. The home page opens with a short overview of your categories, slides and access level.
2. Pick a category on the left. The number beside it is how many slides it holds.
3. Move through slides with the arrows, the keyboard arrow keys, or by clicking a node in the chain.
4. Press Present Slides for a full screen show. Use the arrow keys, Home, End and Escape, or the play button for autoplay. The full screen button fills the whole display.
5. Admins use the buttons under the chain: Edit changes the selected slide, Add inserts a new slide after it, Delete removes it, and Save writes the chain to the database. Unsaved nodes are marked New or Edited, and Discard restores the saved chain.
6. If another admin saved first, a banner asks you to reload the latest chain before you try again.

Setup steps are in docs/INSTALLATION.md.

## Credits

Author: ryzkeos
Published: December 2026

## Version History

- v0.1: first release with categories, linked slide chains, admin editing, viewer mode, presenter and profiles.
- v0.2: frontend redesign with a home overview, refreshed header, footer, slide and chain design, and a full screen presenter.
