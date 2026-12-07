#!/usr/bin/env node
// Makes the pages that redirect the old address of the site, https://wpbrasil.github.io/events-certificates/, to
// https://wpbrasil.github.io/evcert/ (docs/decisions/0108). The old repository serves them (the content of events-certificates/ and
// 404.html); the whole folder is the organization site (wpbrasil/wpbrasil.github.io), a fallback for when the old repository is gone.
//
//   node scripts/redirects.mjs --old=<folder> --out=<folder>
//
// --old holds what the old site had: sitemap-0.xml, llms.txt, llms-full.txt and public/ (templates/ and og-image.png, copied as they
// are: a redirect page cannot stand for a file). Every page of the sitemap gets a page that refreshes to its new address, with the
// canonical; the root 404.html does the same for any other path under /events-certificates/ and nothing else.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const OLD = '/events-certificates/';
const NEW = 'https://wpbrasil.github.io/evcert/';

const arg = ( name ) => process.argv.find( ( a ) => a.startsWith( `--${ name }=` ) )?.slice( name.length + 3 );
const from = arg( 'old' );
const out = arg( 'out' );
if ( ! from || ! out ) {
	console.error( 'Usage: node scripts/redirects.mjs --old=<folder> --out=<folder>' );
	process.exit( 1 );
}

const escape = ( text ) => text.replace( /&/g, '&amp;' ).replace( /"/g, '&quot;' ).replace( /</g, '&lt;' );
const page = ( url ) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Moved to Evcert</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${ escape( url ) }">
<meta http-equiv="refresh" content="0; url=${ escape( url ) }">
<p>This page moved to <a href="${ escape( url ) }">${ escape( url ) }</a>.</p>
</html>
`;
const write = ( path, content ) => {
	mkdirSync( dirname( path ), { recursive: true } );
	writeFileSync( path, content );
};

rmSync( out, { recursive: true, force: true } );
mkdirSync( out, { recursive: true } );
const urls = [ ...readFileSync( join( from, 'sitemap-0.xml' ), 'utf8' ).matchAll( /<loc>([^<]+)<\/loc>/g ) ].map( ( m ) => new URL( m[ 1 ] ).pathname );
for ( const path of urls ) {
	if ( ! path.startsWith( OLD ) ) {
		continue;
	}
	const rest = path.slice( OLD.length );
	write( join( out, 'events-certificates', rest, 'index.html' ), page( NEW + rest ) );
}
cpSync( join( from, 'public' ), join( out, 'events-certificates' ), { recursive: true } );
for ( const text of [ 'llms.txt', 'llms-full.txt' ] ) {
	write( join( out, 'events-certificates', text ), `# Moved\n\nThe plugin is now Evcert: ${ NEW }${ text }\n` );
}
write( join( out, '404.html' ), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Not found</title>
<script>
if ( location.pathname.indexOf( '${ OLD }' ) === 0 ) {
	location.replace( '${ NEW }' + location.pathname.slice( ${ OLD.length } ) + location.search + location.hash );
}
</script>
<p>Not found. The Events Certificates site is now <a href="${ NEW }">Evcert</a>.</p>
</html>
` );
write( join( out, 'index.html' ), `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>WP Brasil</title>
<p>Projetos da comunidade WordPress Brasil: <a href="https://github.com/wpbrasil">github.com/wpbrasil</a>.</p>
</html>
` );
write( join( out, '.nojekyll' ), '' );
write( join( out, 'README.md' ), `# wpbrasil.github.io\n\nRedirects of addresses that moved. \`events-certificates/\` sends the old address of the Evcert site to ${ NEW }.\nMade by \`site/scripts/redirects.mjs\` of https://github.com/wpbrasil/evcert: do not edit by hand.\n\nA fallback: while \`wpbrasil/events-certificates\` has its own Pages, those answer the old address.\n` );
console.log( `redirects: ${ urls.length } pages` );
