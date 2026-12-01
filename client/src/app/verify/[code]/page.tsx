import { Box, Grid, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { BadgeCheck } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ContentSection, EmailPanel, MediaFrame, PageHero, SectionHeading } from "@/components/common/PublicPage";
import { Layout } from "@/components/layout/Layout";
import { findIdCard, idCards } from "@/content/id-cards";
import { organisation } from "@/content/organisation";

/**
 * Where the QR code on a Hope4PKD ID card lands: /verify/<code>. The code is random and is not the
 * ID number printed on the card, so the address cannot be guessed by counting; the page shows the ID.
 *
 * Issued cards are prerendered from content/id-cards.ts. Any other code is rendered on request and
 * gets the "not recognised" answer below rather than the site's generic 404, because the person
 * scanning needs to be told plainly that the card is not one of ours. The page is kept out of search
 * results, the sitemap and the navigation: it is reached by scanning a card, not by browsing.
 */

type Params = { params: Promise<{ code: string }> };

export function generateStaticParams() {
  return idCards.map((card) => ({ code: card.code }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const card = findIdCard((await params).code);
  return {
    title: card ? `ID verification ${card.id}` : "ID verification",
    description: "Check whether an identity card was issued by Hope4PKD Patients Initiative.",
    alternates: { canonical: card ? `/verify/${card.code}` : undefined },
    robots: { index: false, follow: false },
  };
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box layerStyle="hairline" py={4}>
      <Text as="dt" textStyle="bodySm" color="navy.500">
        {label}
      </Text>
      <Text as="dd" textStyle="body" fontWeight="700" color="navy.900" overflowWrap="anywhere">
        {children}
      </Text>
    </Box>
  );
}

function ReportPanel({ subject }: { subject: string }) {
  return (
    <EmailPanel title="Does something look wrong?" subject={subject}>
      Tell us where and when you were shown the card and what the person asked you for. Please do not send
      medical records or bank details.
    </EmailPanel>
  );
}

export default async function VerifyIdPage({ params }: Params) {
  const card = findIdCard((await params).code);

  if (!card) {
    return (
      <Layout>
        <PageHero
          eyebrow="ID verification"
          title="This ID is not recognised."
          description="This code does not belong to any ID card Hope4PKD has issued. If someone showed you a card carrying it, do not rely on the card."
        />
        <ContentSection width="narrow">
          <ReportPanel subject="ID check" />
        </ContentSection>
      </Layout>
    );
  }

  if (card.status === "withdrawn") {
    return (
      <Layout>
        <PageHero
          eyebrow="ID verification"
          title="This ID is no longer valid."
          description={`Hope4PKD has withdrawn ID ${card.id}. Whoever carries it is not acting for Hope4PKD with this card.`}
        />
        <ContentSection width="narrow">
          <ReportPanel subject={`ID check ${card.id}`} />
        </ContentSection>
      </Layout>
    );
  }

  const { holder } = card;
  return (
    <Layout>
      <PageHero
        eyebrow="ID verification"
        title="This ID is genuine."
        description={`Hope4PKD issued ID ${card.id} to the person named below, and it is active today.`}
      />

      <ContentSection>
        <Grid
          templateColumns={{ base: "1fr", md: "minmax(0, 320px) minmax(0, 1fr)" }}
          gap={{ base: 8, md: 16 }}
          alignItems="start"
        >
          {holder.photo && (
            <Box maxW="320px" w="full">
              <MediaFrame
                src={holder.photo.src}
                alt={`Portrait of ${holder.name}`}
                ratio={4 / 5}
                objectPosition={holder.photo.objectPosition}
                sizes="320px"
              />
            </Box>
          )}
          <VStack align="stretch" gap={6} maxW="measure">
            <VStack align="start" gap={2}>
              <Heading as="h2" textStyle="sectionTitle" color="navy.900">
                {holder.name}
              </Heading>
              <Text textStyle="lede" color="navy.500">
                {holder.role}
              </Text>
            </VStack>
            <Box as="dl">
              <Detail label="ID number">{card.id}</Detail>
              <Detail label="Status">
                <HStack as="span" display="inline-flex" gap={2} color="action.700">
                  <BadgeCheck aria-hidden="true" size={20} />
                  <Text as="span">Active</Text>
                </HStack>
              </Detail>
              <Detail label="Issued by">{organisation.legalName}</Detail>
            </Box>
          </VStack>
        </Grid>
      </ContentSection>

      <ContentSection tone="white" size="compact">
        <SectionHeading
          title="Before you rely on it"
          description="Check that the photograph here matches the person carrying the card, and that the address in your browser starts with www.hope4pkd.org. A copied code opens this same page, so the photograph is what ties the card to its holder."
        />
        <ReportPanel subject={`ID check ${card.id}`} />
      </ContentSection>
    </Layout>
  );
}
