import { useState } from "react";
import TabSection from "./TabSection";
import VidejoPlayer from "./VidejoPlayer";
import { useT } from "../lib/i18n";
import { useLanguage } from "../lib/lang";
import { localized, projectVideos, type AdminProject, type ProjectVideo } from "../lib/projects";
import { streamId, videoStillAlt } from "../lib/seo";
import projectBodyCss from "./ProjectBody.css?inline";
import playerCss from "./VidejoPlayer.css?inline";

type Embed =
  | { kind: "player"; stream?: string; file?: string }
  | { kind: "iframe"; src: string };

/**
 * Zet een video om naar een embed. Cloudflare Stream (customer-<code>.
 * cloudflarestream.com/<id> of de legacy videodelivery-host) en losse mp4's
 * spelen in onze eigen VidejoPlayer — samen met het origineel uit R2 als dat er
 * is. YouTube en Vimeo blijven een iframe met hun eigen player.
 */
function toEmbed({ url, original }: ProjectVideo): Embed {
  const cf = url.match(/(customer-[a-z0-9]+\.cloudflarestream\.com)\/([a-f0-9]{32})/i);
  if (cf) return { kind: "player", stream: `https://${cf[1]}/${cf[2]}`, file: original };
  const cfAlt = url.match(/(?:iframe\.videodelivery\.net|watch\.cloudflarestream\.com|videodelivery\.net)\/([a-f0-9]{32})/i);
  if (cfAlt) return { kind: "player", stream: `https://videodelivery.net/${cfAlt[1]}`, file: original };

  const yt = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([\w-]{11})/,
  );
  if (yt) return { kind: "iframe", src: `https://www.youtube.com/embed/${yt[1]}` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}` };

  return { kind: "player", file: original || url };
}

/**
 * Inhoud onder de project-landing: een cream TabSection (tab = projectnaam) met
 * een video-carousel (prev/next-pijlen), en daaronder een navy "HET PROJECT"-
 * sectie met de uitleg in de actieve taal. Video's en tekst komen uit de
 * project-data (beheerd via /admin).
 */
export default function ProjectBody({ project }: { project: AdminProject }) {
  const t = useT();
  const { lang } = useLanguage();
  const [index, setIndex] = useState(0);

  const name = localized(project.name, lang);
  const info = localized(project.info, lang);
  const videos = projectVideos(project);
  const count = Math.max(videos.length, 1); // minstens 1 (placeholder) slide

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(count - 1, i + 1));

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: projectBodyCss + playerCss }} />

      <TabSection title={name}>
        <div className="pb-showcase">
          {count > 1 && (
            <div className="pb-controls">
              <button
                className="pb-arrow"
                onClick={prev}
                disabled={index === 0}
                aria-label={t.project.prev}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                className="pb-arrow"
                onClick={next}
                disabled={index === count - 1}
                aria-label={t.project.next}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          )}

          <div className="pb-viewport">
            <div
              className="pb-track"
              style={{ transform: `translateX(-${index * 100}%)` }}
            >
              {videos.length === 0 ? (
                <div className="pb-slide">
                  <span className="pb-slide-label">Binnenkort beelden</span>
                </div>
              ) : (
                videos.map((video, i) => {
                  const embed = toEmbed(video);
                  const hidden = i !== index;
                  return (
                    <div
                      className="pb-slide"
                      key={`${video.url}-${i}`}
                      aria-hidden={hidden}
                      // Verborgen slides niet bereikbaar met Tab (React 18 kent `inert` nog niet als prop).
                      {...(hidden ? { inert: "" } : {})}
                    >
                      {embed.kind === "iframe" ? (
                        <iframe
                          src={embed.src}
                          title={`${name} video ${i + 1}`}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <VidejoPlayer
                          stream={embed.stream}
                          file={embed.file}
                          title={`${name} video ${i + 1}`}
                          active={!hidden}
                          posterAlt={videoStillAlt(streamId(video.url)?.id ?? "", name)}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </TabSection>

      {info.trim() !== "" && (
        <section className="pb-about">
          <h2 className="pb-about-title">{t.project.about}</h2>
          <p className="pb-about-text">{info}</p>
        </section>
      )}
    </>
  );
}
