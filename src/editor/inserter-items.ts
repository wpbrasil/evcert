/**
 * The elements the inserter offers (and the palette adds): what each is called and the words it is found by. One list for both, so a new element is in both.
 */
import { __ } from '@wordpress/i18n';
import type { Insertable } from './model';

export type InsertItem = { type: Insertable; title: string; keywords: string };

export function insertItems(): InsertItem[] {
	return [
		{ type: 'text', title: __( 'Text', 'evcert' ), keywords: 'paragraph heading title' },
		{ type: 'line', title: __( 'Line', 'evcert' ), keywords: 'separator rule divider' },
		{ type: 'rect', title: __( 'Rectangle', 'evcert' ), keywords: 'square shape box frame' },
		{ type: 'ellipse', title: __( 'Ellipse', 'evcert' ), keywords: 'circle shape ring' },
		{ type: 'group', title: __( 'Group', 'evcert' ), keywords: 'container row stack grid layout wrapper section' },
		{ type: 'image', title: __( 'Image', 'evcert' ), keywords: 'logo picture png jpg' },
		{ type: 'svg', title: __( 'SVG', 'evcert' ), keywords: 'icon logo ornament vector path' },
		{ type: 'logo', title: __( 'Logo', 'evcert' ), keywords: 'logo picture community brand badge' },
		{ type: 'date-of-emission', title: __( 'Date of emission', 'evcert' ), keywords: 'date issue issued emission calendar' },
		{ type: 'signature', title: __( 'Signature', 'evcert' ), keywords: 'signer autograph sign name' },
		{ type: 'verification', title: __( 'Verification', 'evcert' ), keywords: 'qr code verify authenticity hint' },
	];
}
