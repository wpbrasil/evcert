import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { product, repoUrl } from '../product';

// What the site says of the plugin is read from the plugin's own readme.txt, so it is never written twice.
const readme = readFileSync( resolve( process.cwd(), '../readme.txt' ), 'utf8' );
const header = ( key: string ) => readme.match( new RegExp( `^${ key }: *(.+)$`, 'm' ) )?.[ 1 ]?.trim() ?? '';

const playgroundFor = ( file: string ) => `https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/${ product.repo }/trunk/.wordpress-org/blueprints/${ file }`;

export const site = {
	name: product.name,
	tagline: 'Attendance certificates for your events, made in WordPress.',
	version: header( 'Stable tag' ),
	requires: header( 'Requires at least' ),
	tested: header( 'Tested up to' ),
	php: header( 'Requires PHP' ),
	repo: repoUrl,
	playground: playgroundFor( 'blueprint.json' ),
};

/** Where the "Try it" button opens: the Brazilian site opens WordPress and the plugin in pt_BR (blueprint-br.json), the others the English one. */
export const playgroundOf = ( locale = 'en' ) => ( locale === 'br' ? playgroundFor( 'blueprint-br.json' ) : site.playground );

/** An address under the site's base ('/events-certificates/docs/' for 'docs/'). */
export const href = ( path = '' ) => `${ import.meta.env.BASE_URL.replace( /\/$/, '' ) }/${ path.replace( /^\//, '' ) }`;
