<script lang="ts">
  import { DEMO_STEPS, type DemoPanel } from "../demo-journey";
  import ReferenceCases from "./ReferenceCases.svelte";
  import Icon from "./Icon.svelte";
  let { onNavigate, onCase, busy }: { onCase: (id: string) => void; onNavigate: (panel: DemoPanel) => void; busy: boolean } = $props();
</script>
<section class="demo-cover" aria-labelledby="demo-title">
  <div class="demo-cover-copy"><p class="eyebrow">Dossier ouvert / Maison Sillage</p><h2 id="demo-title">Explorer le dossier<br /><em>Maison Sillage</em></h2><p>Ouvrez la fiche du projet de badges, puis retrouvez ses flux, son analyse et son AIPD dans le menu.</p><div class="demo-cover-actions"><button disabled={busy} onclick={() => onNavigate("register")}>Commencer par le registre <Icon name="arrow" /></button><a class="button demo-cover-secondary" href="/app/privacy/demo/" target="_blank" rel="noopener noreferrer">Voir le dossier final <Icon name="arrow" size={16} /><span class="sr-only"> (nouvel onglet)</span></a></div><small>Organisme, intervenants et situations entièrement fictifs.</small></div>
  <div class="demo-dossier" role="group" aria-label="Contenu de l’exercice : 4 activités, 7 flux et 1 AIPD"><span class="dossier-tab">SILLAGE / ÉTUDE DE CAS</span><div class="dossier-paper"><span class="dossier-mark">S.</span><p class="eyebrow">Le dossier de mission</p><h3>Registre, flux<br />et <em>AIPD</em></h3><dl><div><dt>Activités</dt><dd>04</dd></div><div><dt>Flux décrits</dt><dd>07</dd></div><div><dt>AIPD à approfondir</dt><dd>01</dd></div></dl><span class="dossier-seal"><Icon name="eye" size={18} />EXERCICE / NON VALIDÉ</span></div></div>
</section>

<ReferenceCases onChoose={onCase} {busy} />
<details class="mission-directory"><summary>Les dix étapes de la visite complète</summary><ol class="demo-route">{#each DEMO_STEPS as step, i}<li><button disabled={busy} onclick={() => onNavigate(step.panel)}><span class="demo-route-index">{String(i + 1).padStart(2, "0")}</span><span class="demo-route-icon"><Icon name={step.icon} size={27} /></span><span class="demo-route-copy"><strong>{step.title}</strong><span>{step.result}</span></span><Icon name="arrow" size={20} /></button></li>{/each}</ol></details>
<aside class="demo-editorial"><Icon name="book" size={26} /><div><h3>Limites des exemples</h3><p>Fondements juridiques et durées restent à déterminer. L’AIPD demande un approfondissement. Les documents cités sont fictifs.</p><a href="/app/privacy/guide/" target="_blank" rel="noopener noreferrer">Retrouver les méthodes et leurs sources dans le guide <Icon name="arrow" size={16} /></a></div></aside>
