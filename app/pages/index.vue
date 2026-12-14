<template>
  <div class="relative min-h-app-screen overflow-x-hidden bg-bg-primary font-sans text-text-primary selection:bg-accent-primary selection:text-bg-primary">
    <LayoutBackground />

    <div class="relative z-10">
      <LayoutNavbar />
      <main>
        <UiHeroSection id="hero" />
        <UiAboutMeSection id="about-me" />
        <UiEducationSection id="education" />
        <UiExperienceSection id="experience" />
        <UiProjectsSection id="projects" />
      </main>
      <LayoutFooter id="contact" />
    </div>
  </div>
</template>
