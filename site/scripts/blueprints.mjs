// Writes the Playground blueprints from src/data/blueprints.ts and bin/demo/seed.php: the same seed that makes the demo sites
// of the screenshots, run inside Playground.
//
//   npm run blueprints            write them
//   npm run blueprints -- --check fail when a committed blueprint is not what the data and the seed say (npm run check)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blueprints } from '../src/data/blueprints.ts';
import { product } from '../src/product.ts';

const here = dirname( fileURLToPath( import.meta.url ) );
const directory = resolve( here, '../../.wordpress-org/blueprints' );
// The site's own blueprints (and the translation files they write) live apart: the directory's blueprints stay plain.
const siteOut = resolve( here, '../playground' );
const seed = readFileSync( resolve( here, '../../bin/demo/seed.php' ), 'utf8' ).replace( /^<\?php\s*/, '' );
const zip = `https://raw.githubusercontent.com/${ product.repo }/playground/events-certificates.zip`;

const languages = readdirSync( resolve( siteOut, 'pt_BR' ) ).sort();
// The address comes from the folder's real place in the repository, so it cannot name a path that does not exist.
const translationBase = `https://raw.githubusercontent.com/${ product.repo }/trunk/${ relative( resolve( here, '../..' ), resolve( siteOut, 'pt_BR' ) ) }`;
// The plugin's pt_BR files (the .mo and the editor's .json) where WordPress looks for them: the plugin is not on WordPress.org yet, so there is no language pack.
// The site's blueprints write them, so a visitor who starts in English and switches to Português do Brasil in Settings > General finds the plugin translated.
const pluginTranslations = [
	{ step: 'mkdir', path: '/wordpress/wp-content/languages/plugins' },
	...languages.map( ( name ) => ( { step: 'writeFile', path: `/wordpress/wp-content/languages/plugins/${ name }`, data: { resource: 'url', url: `${ translationBase }/${ name }` } } ) ),
];
// The Brazilian blueprint also opens WordPress itself in pt_BR.
const portuguese = [ { step: 'setSiteLanguage', language: 'pt_BR' }, ...pluginTranslations ];

const build = ( scenario, spec ) => ( {
	$schema: 'https://playground.wordpress.net/blueprint-schema.json',
	meta: { title: spec.title, description: spec.description, author: 'camaleaun', categories: [ 'Plugin' ] },
	landingPage: spec.landing,
	preferredVersions: { php: '8.3', wp: 'latest' },
	features: { networking: true },
	login: true,
	steps: [
		...spec.plugins.map( ( slug ) => ( { step: 'installPlugin', pluginData: { resource: 'wordpress.org/plugins', slug }, options: { activate: true } } ) ),
		{ step: 'installPlugin', pluginData: { resource: 'url', url: zip }, options: { activate: true } },
		...( spec.locale === 'br' ? portuguese : spec.site ? pluginTranslations : [] ),
		{
			step: 'runPHP',
			// The seed, as it is, with the case and the language set before it and the light data (one class) for the browser.
			code: `<?php\nrequire_once '/wordpress/wp-load.php';\n$evcert_demo_scenario = '${ spec.scenario ?? scenario }';\n$evcert_demo_locale = '${ spec.locale ?? 'en' }';\n$evcert_demo_light = true;\n${ seed }`,
		},
	],
} );

let stale = false;
for ( const [ scenario, spec ] of Object.entries( blueprints ) ) {
	const text = JSON.stringify( build( scenario, spec ), null, '\t' ) + '\n';
	const out = spec.site ? siteOut : directory;
	const file = resolve( out, spec.file );
	if ( process.argv.includes( '--check' ) ) {
		if ( ! existsSync( file ) || readFileSync( file, 'utf8' ) !== text ) {
			console.error( `${ spec.file }: out of date. Write it again: npm run blueprints` );
			stale = true;
		}
	} else {
		mkdirSync( out, { recursive: true } );
		writeFileSync( file, text );
		console.log( `${ spec.file }: ${ scenario }` );
	}
}
if ( stale ) {
	process.exit( 1 );
}
