import dynamic from 'next/dynamic';

import AnimatedSection from '@/components/portfolio/home/AnimatedSection';
import EducationList from '@/components/portfolio/home/EducationList';
import ProjectSpotlightList from '@/components/portfolio/home/ProjectSpotlightList';
import Title from '@/components/portfolio/home/Title';
import SectionHeading from '@/components/ui/SectionHeading';

const BentoSkills = dynamic(() => import('@/components/portfolio/home/BentoSkills'));
const WorkAccordion = dynamic(() => import('@/components/portfolio/home/WorkAccordion'));

import PortfolioContentLayout from '@/components/portfolio/layout/PortfolioContentLayout';
import DesktopSideNav from '@/components/portfolio/navigation/DesktopSideNav';
import MobileStickyHeader from '@/components/portfolio/navigation/MobileStickyHeader';
import type { HomePageData } from '@/lib/portfolio/homeTypes';

import * as styles from './HomePage.css';

interface Props {
  data: HomePageData;
}

export default function HomePage({ data }: Props) {
  const { featuredProjectsMode, featuredWebProjects, labels, locale, navSections, resumeData } =
    data;
  const { archives, otherExperiences, skills, workExperiences } = resumeData;
  const featuredProjectsTitle =
    featuredProjectsMode === 'role-fit'
      ? labels.sectionFeaturedProjects
      : labels.sectionSelectedProjects;

  const mobileHeader = (
    <MobileStickyHeader
      githubLink={resumeData.introduction.githubLink}
      linkedinLink={resumeData.introduction.linkedinLink}
      name={resumeData.introduction.name}
    />
  );

  return (
    <PortfolioContentLayout
      contentClassName={styles.mainContent}
      mobileHeader={mobileHeader}
      sideNav={<DesktopSideNav sections={navSections} />}
    >
      <AnimatedSection id="section-intro" delay={0}>
        <Title
          name={data.summaryIntroduction.name}
          pillars={data.summaryIntroduction.pillars}
          proof={data.heroProof}
          role={data.summaryIntroduction.role}
          tagline={data.summaryIntroduction.tagline}
        />
      </AnimatedSection>

      <div className={styles.contentWrapper}>
        {workExperiences.length > 0 && (
          <>
            {featuredWebProjects.length > 0 && (
              <AnimatedSection
                id="section-featured"
                delay={90}
                aria-labelledby="section-featured-heading"
              >
                <SectionHeading id="section-featured-heading" title={featuredProjectsTitle} />
                <ProjectSpotlightList
                  experiences={featuredWebProjects}
                  labels={labels}
                  variant="spotlight"
                  skillLimit={6}
                />
              </AnimatedSection>
            )}

            <AnimatedSection id="section-work" delay={180} aria-labelledby="section-work-heading">
              <SectionHeading id="section-work-heading" title={labels.sectionWork} />
              <WorkAccordion experiences={workExperiences} locale={locale} />
            </AnimatedSection>
          </>
        )}

        <AnimatedSection id="section-skills" delay={270} aria-labelledby="section-skills-heading">
          <SectionHeading id="section-skills-heading" title={labels.sectionSkills} />
          {skills && <BentoSkills locale={locale} skills={skills} />}
        </AnimatedSection>

        {otherExperiences.length > 0 && (
          <AnimatedSection
            id="section-projects"
            delay={360}
            aria-labelledby="section-projects-heading"
          >
            <SectionHeading id="section-projects-heading" title={labels.sectionAwards} />
            <ProjectSpotlightList experiences={otherExperiences} labels={labels} variant="resume" />
          </AnimatedSection>
        )}

        {archives.length > 0 && (
          <AnimatedSection
            id="section-archives"
            delay={450}
            aria-labelledby="section-archives-heading"
          >
            <SectionHeading id="section-archives-heading" title={labels.sectionArchives} />
            <ProjectSpotlightList experiences={archives} labels={labels} variant="resume" />
          </AnimatedSection>
        )}

        <AnimatedSection
          id="section-education"
          delay={540}
          aria-labelledby="section-education-heading"
        >
          <SectionHeading id="section-education-heading" title={labels.sectionEducation} />
          {resumeData.education && <EducationList education={resumeData.education} />}
        </AnimatedSection>
      </div>
    </PortfolioContentLayout>
  );
}
