/**
 * The Options menu of a block, as a list (pure: tested in tests/js/options-menu.test.mjs). The block toolbar, the toolbar of several blocks and the List's menu of a row show this
 * one list, in the post editor's order with its shortcuts: Copy, Cut, Duplicate, Add before, Add after | Group, Lock, Rename, Hide | Delete. What the post has no equivalent for
 * (Add note, Create pattern, Edit as HTML) is not here, and the shortcut of an item the post gives none (Lock) is not shown. Align, for several blocks, is ours: a design tool's.
 */
import { __ } from '@wordpress/i18n';
import { display } from './shortcuts';

export type MenuId =
	| 'copy' | 'cut' | 'duplicate' | 'add-before' | 'add-after'
	| 'align-left' | 'align-center' | 'align-right' | 'align-top' | 'align-middle' | 'align-bottom'
	| 'group' | 'row' | 'stack' | 'grid' | 'ungroup' | 'lock' | 'rename' | 'visibility' | 'delete';

export type MenuEntry = { id: MenuId; label: string; shortcut?: string; disabled?: boolean; info?: string };
export type MenuSection = { label?: string; entries: MenuEntry[] };

export type MenuInput = {
	/** Whether the keys are the Mac's (⌘⌥⇧) or the others' (Ctrl+Alt+Shift). */
	mac: boolean;
	/** How many blocks the menu is for. */
	count: number;
	/** The one block is a group (it can be ungrouped). */
	oneGroup: boolean;
	/** Whether these blocks can be put in a group. */
	canGroup: boolean;
	allLocked: boolean;
	/** Whether the blocks are hidden (so the item shows them). */
	hiddenAnywhere: boolean;
	/** Whether what is selected has to stay (the code of authenticity…): it cannot be cut or deleted. */
	required: boolean;
	/** Whether Grid is offered as a way to group (the flag `evcert_editor_grid`; off by default). */
	grid?: boolean;
};

export function optionsMenu( input: MenuInput ): MenuSection[] {
	const { mac, count, oneGroup, canGroup, allLocked, hiddenAnywhere, required } = input;
	const keys = display( mac );
	const one = count === 1;
	const out: MenuSection[] = [];

	out.push( {
		entries: [
			{ id: 'copy', label: __( 'Copy', 'evcert' ), shortcut: keys.primary( 'c' ) },
			{ id: 'cut', label: __( 'Cut', 'evcert' ), shortcut: keys.primary( 'x' ), disabled: required },
			{ id: 'duplicate', label: __( 'Duplicate', 'evcert' ), shortcut: keys.primaryShift( 'd' ) },
			...( one
				? ( [
						{ id: 'add-before', label: __( 'Add before', 'evcert' ), shortcut: keys.primaryAlt( 't' ) },
						{ id: 'add-after', label: __( 'Add after', 'evcert' ), shortcut: keys.primaryAlt( 'y' ) },
				  ] as MenuEntry[] )
				: [] ),
		],
	} );

	if ( count > 1 ) {
		out.push( {
			label: __( 'Align', 'evcert' ),
			entries: [
				{ id: 'align-left', label: __( 'Align left', 'evcert' ) },
				{ id: 'align-center', label: __( 'Align center', 'evcert' ) },
				{ id: 'align-right', label: __( 'Align right', 'evcert' ) },
				{ id: 'align-top', label: __( 'Align top', 'evcert' ) },
				{ id: 'align-middle', label: __( 'Align middle', 'evcert' ) },
				{ id: 'align-bottom', label: __( 'Align bottom', 'evcert' ) },
			],
		} );
	}

	const manage: MenuEntry[] = [];
	if ( one && oneGroup ) {
		manage.push( { id: 'ungroup', label: __( 'Ungroup', 'evcert' ), shortcut: keys.primaryShift( 'g' ) } );
	} else if ( canGroup ) {
		manage.push( { id: 'group', label: __( 'Group', 'evcert' ), shortcut: keys.primary( 'g' ) } );
		if ( ! one ) {
			manage.push(
				{ id: 'row', label: __( 'Row', 'evcert' ) },
				{ id: 'stack', label: __( 'Stack', 'evcert' ) },
				...( input.grid ? [ { id: 'grid' as const, label: __( 'Grid', 'evcert' ) } ] : [] )
			);
		}
	}
	manage.push( { id: 'lock', label: allLocked ? __( 'Unlock', 'evcert' ) : __( 'Lock', 'evcert' ) } );
	if ( one ) {
		manage.push( { id: 'rename', label: __( 'Rename', 'evcert' ), shortcut: keys.primaryAlt( 'r' ) } );
	}
	manage.push( { id: 'visibility', label: hiddenAnywhere ? __( 'Show', 'evcert' ) : __( 'Hide', 'evcert' ), shortcut: keys.primaryShift( 'h' ) } );
	out.push( { entries: manage } );

	out.push( {
		entries: [
			{
				id: 'delete',
				label: __( 'Delete', 'evcert' ),
				shortcut: keys.access( 'z' ),
				disabled: required,
				info: required ? ( one ? __( 'Required: it can be moved, not deleted.', 'evcert' ) : __( 'Required: they can be moved, not deleted.', 'evcert' ) ) : undefined,
			},
		],
	} );

	return out;
}
