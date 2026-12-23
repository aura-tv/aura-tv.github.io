import {readFile, writeFile} from 'node:fs/promises';
const response = await fetch('https://api.github.com/repos/aura-tv/aura-tv.github.io/releases/latest', {
  headers: process.env.GITHUB_TOKEN ? {Authorization:'Bearer '+process.env.GITHUB_TOKEN} : {},
  signal: AbortSignal.timeout(15000)
});
if (!response.ok) throw Error('GitHub Releases HTTP '+response.status);
const release = await response.json();
const version = /^v?(\d+\.\d+\.\d+)(?:-build\d+)?$/.exec(release.tag_name)?.[1];
if (!version) throw Error('Version inconnue');
for (const name of ['AURA-TV.exe','AURA-TV.apk']) {
  if (!release.assets.some(a=>a.name===name && a.state==='uploaded' && a.size>0)) throw Error('Fichier absent : '+name);
}
const date = lang => new Date(release.published_at).toLocaleDateString(lang,{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'});
const file = 'index.html';
const html = await readFile(file,'utf8');
if (!html.includes('class="dl-version"')) throw Error('Bloc version absent');
await writeFile(file,html.replace(/<p class="dl-version".*?<\/p>/,'<p class="dl-version" data-en="Current version: <strong>'+version+'</strong> · released '+date('en-GB')+'">Version actuelle : <strong>'+version+'</strong> · publiée le '+date('fr-FR')+'</p>'));
// Lu par l'application (Windows et APK direct) pour annoncer une nouvelle version. Numéro public seulement, jamais le build.
await writeFile('public/version.json',JSON.stringify({version,date:release.published_at.slice(0,10)})+'\n');
console.log('Version publique vérifiée',version);
