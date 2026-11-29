import { Giscus } from "@/components/discussion";
import { Section } from "@/components/layout/section";

/** The last page: questions, ideas and bug reports, kept in the repository's GitHub Discussions. */
export function Discussion() {
  return (
    <Section
      id="discussion"
      title="Discussion"
      lede={<p>Questions, ideas, and bug reports. Sign in with GitHub to post.</p>}
    >
      <Giscus />
    </Section>
  );
}
