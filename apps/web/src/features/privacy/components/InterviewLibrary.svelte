<script lang="ts">
  import { startingPoints } from "../guidance";
  import Icon from "./Icon.svelte";
  import InterviewPlaybook from "./InterviewPlaybook.svelte";
</script>

<section class="interview-library" aria-labelledby="trames-metier">

  <h2 id="trames-metier">Trames d’entretien métier</h2>
  <p>Choisissez une activité pour consulter les questions, documents à demander et sources.</p>
  <p class="help">Ces {startingPoints.length} trames couvrent des situations courantes. Elles ne remplacent pas l’examen du contexte ni des règles propres à votre secteur.</p>
  <div class="interview-library-list">{#each startingPoints as example}<details class="business-chapter" id={`entretien-${example.id}`}><summary><span class="business-chapter-icon"><Icon name={example.icon} size={28} /></span><span><small>TRAME {String(startingPoints.indexOf(example) + 1).padStart(2, "0")}</small><strong>{example.title}</strong><span>{example.question}</span></span><Icon name="chevron" size={20} /></summary><InterviewPlaybook {example} /></details>{/each}</div>
</section>
