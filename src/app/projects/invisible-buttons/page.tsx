import type { Metadata } from "next";

import { ContentPage } from "@/components/sites/awrs-me-f38a6f68/en-7a4ba3ba/ContentPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { IMG } from "@/lib/projects";
import { SITE, pageOpenGraph } from "@/lib/site";
import { graph, webPageSchema, type Crumb } from "@/lib/structured-data";

const TITLE = "InvisibleButtons";
const DESCRIPTION =
  "Turn a desk into a pair of invisible buttons, a single microphone acoustic tap detector that tells taps apart by timbre instead of position, wrapped in an Electron desktop app.";

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: TITLE, path: "/projects/invisible-buttons" },
];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/projects/invisible-buttons/" },
  openGraph: pageOpenGraph({
    path: "/projects/invisible-buttons",
    title: `${TITLE} | ${SITE.name}`,
    description: DESCRIPTION,
  }),
};

const SHOT = `${IMG}/invisible-buttons`;

function Shot({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="not-prose mt-6 mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="w-full rounded-xl border border-[var(--awrs-border)] shadow-xl"
      />
      <figcaption className="mt-2 text-sm text-[var(--awrs-text-tertiary)]">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function InvisibleButtonsPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({
            path: "/projects/invisible-buttons",
            name: TITLE,
            description: DESCRIPTION,
            crumbs: CRUMBS,
          })
        )}
      />
      <ContentPage
        crumbs={CRUMBS}
        title={TITLE}
        intro="A Windows friendly, single microphone acoustic tap detector. Tap the desk to the left of the mic and it presses one key, tap to the right and it presses another. Everything runs locally, wrapped in an Electron desktop app on top of a Python audio engine."
      >
        <Shot
          src={`${SHOT}/shot1.webp`}
          alt="InvisibleButtons Tap Zones screen, showing left and right zone controls either side of a live microphone level display"
          caption="The Tap Zones screen, the one I use day to day: bind a key to each side and watch the live confidence."
        />

        <h2>What it is</h2>
        <p>
          I started this after seeing <em>Holo</em>, a macOS project that
          locates a tap by measuring the time difference of arrival between
          multiple microphones. Most Windows laptops only expose a single
          mono capture stream though, and the few that expose more usually
          run hardware or driver level noise suppression that wrecks the
          inter channel phase relationship that trick depends on. So that
          approach just does not work on Windows, and I had to find another
          way in.
        </p>
        <p>
          Instead of locating the tap in space, I treat it as a{" "}
          <strong>timbre</strong> problem. A tap to the left of the
          microphone travels through a different amount of chassis and desk
          material than one to the right, so it ends up with a measurably
          different spectral envelope. I capture that envelope with MFCCs
          (mel frequency cepstral coefficients) and train a small
          scikit-learn classifier to tell the two apart, all from one
          microphone, on stock Windows audio.
        </p>

        <h2>How it works</h2>
        <p>On every tap, the pipeline runs like this:</p>
        <p className="font-mono text-sm rounded-lg border border-[var(--awrs-border)] bg-[var(--awrs-bg-secondary)] px-4 py-3 text-[var(--awrs-text-secondary)]">
          mic → adaptive onset detector → 0.5s window → MFCC features → novelty
          gate → classifier → gesture → action
        </p>
        <p>
          I split detection into a sensitive front end and a strict back end,
          because those two jobs actually pull in opposite directions.
        </p>
        <p>
          <strong>Finding the tap.</strong> Comparing loudness against a
          threshold measured once at startup falls apart the moment the room
          changes. Turn on a fan and the detector either fires nonstop or,
          once you raise the threshold to cope, goes deaf. So instead it
          tracks the room continuously and triggers on the two things that
          actually characterise a tap: a jump in band limited energy, and a
          simultaneous jump in <em>spectral flux</em>, which measures how
          much the spectrum changed rather than how loud it got. Steady
          noise, however loud, barely moves the flux at all. The comparison
          is against the previous 70 milliseconds or so, not a long term
          average, and that is what tells a tap apart from a room simply
          getting louder.
        </p>
        <p>
          <strong>Deciding it was a tap.</strong> A two class model has to
          answer &quot;left&quot; or &quot;right&quot; about anything you
          hand it, so without help a cough or a keystroke would get
          classified as a keystroke press. I put two gates in front of it.
          One is a <strong>novelty gate</strong>, which measures how far the
          current window sits from the calibrated taps in feature space and
          rejects anything further away than the calibration set is from
          itself. The other is an optional{" "}
          <strong>background noise class</strong>, recorded by typing,
          talking and moving around for a minute so the classifier can just
          answer &quot;that was nothing&quot; directly. On synthetic room
          benchmarks the front end went from 64 false triggers down to zero
          while a fan spun up, and the novelty gate rejects thuds, speech,
          keystrokes, claps and music (sounds that used to get classified as
          a confident left or right) without losing a single genuine tap.
        </p>

        <Shot
          src={`${SHOT}/shot2.webp`}
          alt="InvisibleButtons Calibrate and Train screen, showing recorded tap samples and cross-validated model accuracy"
          caption="Calibrate and Train: record labelled taps, fit the classifier, and check the cross validated accuracy."
        />

        <h2>Design notes</h2>
        <p>
          <strong>Loudness is thrown away on purpose.</strong> Tap windows
          get peak normalised before feature extraction, because how hard you
          tap varies far more between two taps on the same side than the
          left and right difference ever does. Amplitude is a trap, so the
          model works on timbre alone.
        </p>
        <p>
          <strong>dB is measured against each window&apos;s own peak.</strong>{" "}
          Most of a 0.5 second window is near silence after the tap has died
          away. If you convert that to dB against a fixed reference, the
          silence ends up encoding the room&apos;s noise floor instead of the
          tap, so a model calibrated in a quiet room would collapse to one
          constant prediction the moment the room got noisier. Clamping the
          range below each window&apos;s own peak keeps the features focused
          on the tap itself, accuracy holds up to roughly sixteen times the
          calibration noise floor.
        </p>
        <p>
          <strong>The audio callback does almost nothing.</strong> MFCC
          extraction and prediction take tens of milliseconds, far too long
          to run inside a PortAudio callback without causing dropouts. So the
          callback just copies blocks into a ring buffer and queues an event,
          and a worker thread does the actual work.
        </p>
        <p>
          <strong>Warm up happens before the stream is trusted.</strong>{" "}
          librosa&apos;s numba kernels JIT compile on first use. Until that
          finishes, the engine meters audio but refuses to trigger, because a
          tap detected mid compile would stall the worker for tens of seconds
          and the app would look like it had frozen.
        </p>

        <Shot
          src={`${SHOT}/shot3.webp`}
          alt="InvisibleButtons Sensor Calibration screen, showing a live oscilloscope, surface presets and detection gate sliders"
          caption="Sensor Calibration: a live oscilloscope, surface presets, detection gates, and a tap event log."
        />

        <h2>The app</h2>
        <p>Five screens, all driven by the same live audio engine.</p>
        <ul>
          <li>
            <strong>Tap Zones.</strong> Bind a key to each side, watch the
            live confidence, fire a zone by hand.
          </li>
          <li>
            <strong>Macro Bindings.</strong> Build multi step pipelines
            (keystroke, text, delay, shell command, app launch, sound)
            triggered by single, double or triple taps.
          </li>
          <li>
            <strong>Sensor Calibration.</strong> Live oscilloscope, surface
            presets, detection gates, tap event log.
          </li>
          <li>
            <strong>Calibrate &amp; Train.</strong> Record samples, fit the
            model, read the cross validated accuracy.
          </li>
          <li>
            <strong>Preferences.</strong> Startup behaviour, dependency
            checks, profile import and export, reset.
          </li>
        </ul>
        <p>
          Under the hood, Electron spawns one long lived{" "}
          <code>python -m src.daemon</code> process and talks to it over
          stdin and stdout in JSON lines. Requests carry an id and get a
          reply back, while meter levels, detected taps and training output
          just arrive as events whenever they happen. The renderer never
          touches Node directly, everything goes through a typed bridge
          exposed in the preload script. Since anything printed to stdout
          would corrupt that protocol stream, the daemon claims real stdout
          for protocol frames and points Python&apos;s own{" "}
          <code>stdout</code> at stderr instead.
        </p>

        <h2>Stack</h2>
        <p>
          Python underneath (librosa for the MFCCs, scikit-learn for the
          classifier, sounddevice and PortAudio for capture), wrapped in an
          Electron and vanilla JS desktop shell. I tested it with a synthetic
          tap generator, basically a damped sum of resonances, low and slow
          for the left side, higher and faster for the right, so I could
          exercise the detection pipeline, the JSON bridge and the UI itself
          without needing a microphone or another person around to tap on
          command.
        </p>
      </ContentPage>
    </>
  );
}
