---
title: "What an agent and the palette can do"
description: "Every action of the interface, with the ability and the command palette entry that do it."
---

This table is made from `docs/parity.json` in the plugin: each thing a person does on a screen, the **ability** an AI agent uses for it (see [Abilities](../abilities/)) and the **command** of the palette (Cmd/Ctrl + K) that goes to it. An action with no ability says why.

## Templates

| Action | Ability | Palette | Note |
|---|---|---|---|
| See the list of templates | `evcert/get-templates` | `evcert/admin-go-templates` |  |
| Make a new template (Basic, blank or a copy) | `evcert/create-template` | `evcert/admin-new-template` |  |
| Duplicate a template | `evcert/create-template` |  | start: copy, copy_of: the ID |
| Rename a template | `evcert/update-template` |  |  |
| Say which roles a template applies to | `evcert/update-template` |  |  |
| Make a template the default one | `evcert/set-template-use` |  | use: everyone |
| Make a template the Quick generator's | `evcert/set-template-use` |  | use: quick-generator |
| Move a template in the list (drag, or up/down) | `evcert/move-template` |  | after: the template it goes after (what a drag says) |
| Move a template to the Trash | `evcert/trash-template` |  | The default one stays |
| Restore a template from the Trash | `evcert/restore-template` |  |  |
| Delete a template for good | `evcert/delete-template` |  | Asks for confirm |
| Empty the Trash of templates |  |  | Delete each one with delete-template |
| Restore the starter templates | `evcert/restore-starter-templates` |  |  |
| Open a template by its name | `evcert/get-template` |  | Palette: Open template: <name> (a search, not a fixed command) |
| Quick Edit a template (name, slug, roles) | `evcert/update-template` |  | title, slug, roles |

## Editor

| Action | Ability | Palette | Note |
|---|---|---|---|
| Save the template | `evcert/update-template` | `evcert/editor-save` |  |
| Change one element of a template (a part, by its id) | `evcert/patch-template` |  | An agent's way to change a part without sending the design whole; a person edits the element in the editor |
| Undo and redo |  | `evcert/editor-undo` | The editing session's history: an agent writes the whole design |
| Redo |  | `evcert/editor-redo` | The editing session's history |
| Add a block | `evcert/update-template` | `evcert/editor-add` | The elements of a design are written whole; see get-design-schema |
| Add: Text | `evcert/update-template` | `evcert/editor-add-text` |  |
| Add: Line | `evcert/update-template` | `evcert/editor-add-line` |  |
| Add: Rectangle | `evcert/update-template` | `evcert/editor-add-rect` |  |
| Add: Ellipse | `evcert/update-template` | `evcert/editor-add-ellipse` |  |
| Add: Group | `evcert/update-template` | `evcert/editor-add-group` |  |
| Add: Image | `evcert/update-template` | `evcert/editor-add-image` |  |
| Add: SVG | `evcert/update-template` | `evcert/editor-add-svg` |  |
| Add: Logo | `evcert/update-template` | `evcert/editor-add-logo` |  |
| Add: Date of emission | `evcert/update-template` | `evcert/editor-add-date-of-emission` |  |
| Add: Signature | `evcert/update-template` | `evcert/editor-add-signature` |  |
| Add: Verification | `evcert/update-template` | `evcert/editor-add-verification` |  |
| Write or change a text, its fields and its marks | `evcert/update-template` |  | runs and fields in the design |
| Write a text in another language | `evcert/update-template` | `evcert/editor-language-*` | variants[locale]; one palette command per language |
| Group and ungroup elements | `evcert/update-template` | `evcert/editor-group` | group, row, stack or grid (arrange) |
| Ungroup | `evcert/update-template` | `evcert/editor-ungroup` |  |
| Lock, unlock | `evcert/update-template` | `evcert/editor-lock` |  |
| Rename a block | `evcert/update-template` | `evcert/editor-rename` |  |
| Rename the template | `evcert/update-template` | `evcert/editor-rename-template` |  |
| Add a block before or after another | `evcert/update-template` | `evcert/editor-add-before`, `evcert/editor-add-after` |  |
| Hide, show | `evcert/update-template` | `evcert/editor-hide` |  |
| Align elements | `evcert/update-template` | `evcert/editor-align-left`, `evcert/editor-align-center`, `evcert/editor-align-right`, `evcert/editor-align-top`, `evcert/editor-align-middle`, `evcert/editor-align-bottom` | Six alignments |
| Bring to front, send to back | `evcert/update-template` | `evcert/editor-front`, `evcert/editor-forward`, `evcert/editor-backward`, `evcert/editor-back` | The order of the list is the order of the design |
| Duplicate the selection | `evcert/update-template` | `evcert/editor-duplicate` |  |
| Delete the selection | `evcert/update-template` | `evcert/editor-delete` |  |
| Select all |  | `evcert/editor-select-all` | Selection is the editing session's |
| Position (inline start, block start, align, constraints) and dimensions (width, height, text height, content position of a text with a height, rotation, opacity) | `evcert/update-template` | `evcert/editor-tab-block` | inline and block (start, width, height, mode, modeStart, modeEnd) and reference in the file; no height is Auto; a text with a height has style.typography.align { text, vertical } (center, bottom) for its content position |
| Typography: font, size, line height, letter spacing, case | `evcert/update-template` | `evcert/editor-tab-block` |  |
| Color, border, radius, stroke | `evcert/update-template` | `evcert/editor-tab-block` |  |
| Page: size, margin, background | `evcert/update-template` | `evcert/editor-tab-design` |  |
| Colors and theme (light and dark values) | `evcert/update-template` | `evcert/editor-tab-design` |  |
| Preview data of the design | `evcert/update-template` | `evcert/editor-tab-design` | sample |
| Which roles the template applies to | `evcert/update-template` | `evcert/editor-tab-design` | roles |
| See the template as a certificate | `evcert/render-template` | `evcert/editor-preview` | html, pdf or png; locale, light or dark, front or back |
| Dark mode | `evcert/render-template` | `evcert/editor-dark` | mode: dark, when Settings offers it |
| Show the declaration page | `evcert/render-template` | `evcert/editor-side` | side: back |
| Export the template as a file | `evcert/export-template` | `evcert/editor-export` | The block markup; a single template is not restricted (ADR 0044) |
| Export a template with its pictures and fonts (.zip) | `evcert/export-template` | `evcert/editor-export-zip` | format: zip; import-template takes the zip; missing_fonts says the families the site lacks (never fetched) |
| Import a template file | `evcert/import-template` | `evcert/editor-import` | A new template, or the one named by id |
| Clear the design | `evcert/update-template` | `evcert/editor-clear` |  |
| Restore the design | `evcert/restore-starter-templates` | `evcert/editor-restore` |  |
| Zoom and fit the canvas |  | `evcert/editor-zoom-in`, `evcert/editor-zoom-out`, `evcert/editor-zoom-100`, `evcert/editor-fit-view`, `evcert/editor-fit-horizontal`, `evcert/editor-fit-vertical` | A view of the canvas: nothing to do for an agent |
| Show or hide the List and the settings |  | `evcert/editor-layers` | A view of the editor |
| Show or hide the settings panel |  | `evcert/editor-sidebar` | A view of the editor |
| Go to another screen |  | `evcert/editor-go-templates`, `evcert/editor-go-certificates`, `evcert/editor-go-events`, `evcert/editor-go-quick`, `evcert/editor-go-settings` | Navigation |

## Settings

| Action | Ability | Palette | Note |
|---|---|---|---|
| Open the tab: features | `evcert/get-settings` | `evcert/admin-settings-features` |  |
| Open the tab: certificates | `evcert/get-settings` | `evcert/admin-settings-certificates` |  |
| Open the tab: verification | `evcert/get-settings` | `evcert/admin-settings-verification` |  |
| Open the tab: declaration | `evcert/get-settings` | `evcert/admin-settings-declaration` |  |
| Open the tab: data | `evcert/get-settings` | `evcert/admin-settings-data` |  |
| Open the tab: tools | `evcert/get-settings` | `evcert/admin-settings-tools` |  |
| Change a setting | `evcert/update-settings` | `evcert/admin-go-settings` | Every setting but delete_data, which is for a person |
| Say whether data is deleted when the plugin is uninstalled |  |  | Human only: an agent can read it, not change it |
| Change the signature | `evcert/update-settings` |  | signature_svg, remove_signature |

## Events

| Action | Ability | Palette | Note |
|---|---|---|---|
| See the events | `evcert/get-events` | `evcert/admin-go-events` |  |
| Make an event | `evcert/create-event` |  |  |
| Change an event | `evcert/update-event` |  |  |
| Move an event to the Trash | `evcert/trash-event` |  |  |
| Restore an event | `evcert/restore-event` |  |  |
| Delete an event for good | `evcert/delete-event` |  | Asks for confirm |

## Participants

| Action | Ability | Palette | Note |
|---|---|---|---|
| See the participants of an event | `evcert/get-participants` |  |  |
| Add participants (a list, text or a Meetup CSV) | `evcert/add-participants` |  |  |
| Change a participant | `evcert/update-participant` |  |  |
| Mark attended, no show or registered | `evcert/set-participant-status` |  |  |
| Move participants to the Trash | `evcert/remove-participants` |  |  |
| Restore participants | `evcert/restore-participants` |  |  |
| Issue the certificates | `evcert/issue-certificates` |  |  |

## Certificates

| Action | Ability | Palette | Note |
|---|---|---|---|
| See and search the certificates; check a code | `evcert/get-certificates` | `evcert/admin-go-certificates` |  |
| Revoke a certificate | `evcert/revoke-certificate` |  |  |
| Correct a certificate | `evcert/correct-certificate` |  |  |
| Move a certificate to the Trash | `evcert/trash-certificate` |  |  |
| Restore a certificate | `evcert/restore-certificate` |  |  |
| Delete a certificate for good | `evcert/delete-certificate` |  | Asks for confirm |

## Quick generator

| Action | Ability | Palette | Note |
|---|---|---|---|
| Make an event and its certificates from a list | `evcert/quick-issue` | `evcert/admin-go-quick` |  |
| Import the people of a WordCamp | `evcert/import-wordcamp-people` |  | Only where CampTix (WordCamp.org) is active |
| Import an event of GatherPress | `evcert/import-gatherpress-event` |  | Only where GatherPress is active |

## Export and Import

| Action | Ability | Palette | Note |
|---|---|---|---|
| Export data (JSON) | `evcert/export-data` | `evcert/admin-go-export` | The pictures and fonts of a ZIP do not travel |
| Import data (JSON) | `evcert/import-data` | `evcert/admin-go-import` | Rewriting and the settings ask for confirm |

## Tools

| Action | Ability | Palette | Note |
|---|---|---|---|
| Make the pages again, the starter templates, tables, addresses, cache | `evcert/run-tool` |  |  |

## Overview

| Action | Ability | Palette | Note |
|---|---|---|---|
| See how the site is set up | `evcert/get-overview` |  |  |
| See the design schema | `evcert/get-design-schema` |  |  |
| Check a design without saving | `evcert/validate-design` |  |  |
