import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { product, repoUrl } from '../product';

// What the site says of the plugin is read from the plugin's own readme.txt, so it is never written twice.
const readme = readFileSync( resolve( process.cwd(), '../readme.txt' ), 'utf8' );
const header = ( key: string ) => readme.match( new RegExp( `^${ key }: *(.+)$`, 'm' ) )?.[ 1 ]?.trim() ?? '';

// dock=full-width-collapsed: the Playground bar is one slim row stuck to the bottom. language: the Playground interface (not WordPress) in that language.
const playgroundFor = ( file: string, language = '' ) => `https://playground.wordpress.net/?dock=full-width-collapsed${ language ? `&language=${ language }` : '' }&blueprint-url=https://raw.githubusercontent.com/${ product.repo }/trunk/${ file }`;

export const site = {
	name: product.name,
	tagline: 'Attendance certificates for your events, made in WordPress.',
	version: header( 'Stable tag' ),
	requires: header( 'Requires at least' ),
	tested: header( 'Tested up to' ),
	php: header( 'Requires PHP' ),
	repo: repoUrl,
	// The directory page, in English for every language of the site; GitHub releases while the plugin is not listed.
	download: product.wporgSlug ? `https://wordpress.org/plugins/${ product.wporgSlug }/` : `${ repoUrl }/releases/latest`,
	playground: playgroundFor( 'site/playground/blueprint-standalone.json' ),
};

/** Where the "Try it" button opens: the Brazilian site opens WordPress and the plugin in pt_BR (blueprint-br.json), the others the English one. */
export const playgroundOf = ( locale = 'en' ) => ( locale === 'br' ? playgroundFor( 'site/playground/blueprint-br.json', 'pt_BR' ) : site.playground );

/** An address under the site's base ('/evcert/docs/' for 'docs/'). */
export const href = ( path = '' ) => `${ import.meta.env.BASE_URL.replace( /\/$/, '' ) }/${ path.replace( /^\//, '' ) }`;
