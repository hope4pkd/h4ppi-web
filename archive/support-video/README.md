# Support video (archived 2026-11-23)

The "Watch how to ask us for support" section was taken off /support at the owner's request.
These files are kept here, outside `client/`, so they are not typechecked, linted or built.

| File | Came from |
| --- | --- |
| `VideoEmbed.tsx` | `client/src/components/common/VideoEmbed.tsx` |
| `media.ts` | `client/src/content/media.ts` (YouTube id `aD-wS6jyAsM`) |
| `support-video.spec.ts` | the two video tests in `client/e2e/public.spec.ts` |

## To restore

1. Move `VideoEmbed.tsx` and `media.ts` back to the paths above.
2. Put the section back in `client/src/app/support/page.tsx`, between "What we can help with" and "How it works":

   ```tsx
   import { VideoEmbed } from "@/components/common/VideoEmbed";
   import { supportVideo } from "@/content/media";

   <ContentSection divider>
     <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 5fr) minmax(0, 7fr)" }} gap={{ base: 8, lg: 16 }} alignItems="center">
       <SectionHeading
         title="Watch how to ask us for support"
         description={`A ${supportVideo.length} video for patients and families on how to ask Hope4PKD for help.`}
       />
       <VideoEmbed youtubeId={supportVideo.youtubeId} title={supportVideo.title} />
     </Grid>
   </ContentSection>
   ```

3. Re-add the thumbnail host to `images` in `client/next.config.ts`:

   ```ts
   // Thumbnails for embedded YouTube videos (VideoEmbed). Proxied through /_next/image, so the
   // reader's browser does not contact YouTube before they press play.
   remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
   ```

4. Paste the tests from `support-video.spec.ts` back into `client/e2e/public.spec.ts`.

The consent plumbing the player relies on (`client/src/lib/consent.ts`, the cookie banner, the
"YouTube video only" choice on /cookies, and the YouTube sections of the privacy and cookies notices)
was left in place.
