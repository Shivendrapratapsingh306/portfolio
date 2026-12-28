import { Stage } from '@/components/scene/Stage';
import { About, Capabilities, Contact, Header, Hero } from '@/components/sections/Home';
import { Work } from '@/components/sections/Work';
import { Cursor } from '@/components/ui/Cursor';
import { Preloader } from '@/components/ui/Preloader';
import { SmoothScroll } from '@/components/ui/SmoothScroll';

export default function Page() {
  return (
    <>
      <a href="#work" className="fixed left-4 top-[-80px] z-[90] rounded-full bg-text px-5 py-3 text-bg focus:top-4">Skip to work</a>
      <Preloader /><SmoothScroll /><Stage /><Cursor />
      <Header />
      <main><Hero /><Work /><About /><Capabilities /></main>
      <Contact />
    </>
  );
}
