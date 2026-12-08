import { motion } from 'framer-motion';
import SmartImage from '../../../components/media/SmartImage';
import SectionTitle from '../../../components/ui/SectionTitle';
import { M } from '../../../utils/media';
import { uz } from '../../../locales/uz';

const photos = ['step-order', 'step-manager', 'step-chef', 'step-waiter', 'step-payment'];

export default function HowItWorks() {
  return (
    <section id="qanday-ishlaydi" className="container-x scroll-mt-24 py-20">
      <SectionTitle caption="Tizim" title={uz.home.howTitle} subtitle={uz.home.howSub} />
      <ol className="relative flex flex-col gap-10 md:flex-row md:gap-4">
        <motion.span
          className="absolute left-[60px] top-[60px] hidden h-0.5 origin-left border-t-2 border-dashed border-saroy-gold/60 md:block md:left-[10%] md:right-[10%]"
          initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} aria-hidden
        />
        {uz.home.steps.map((title, i) => (
          <motion.li
            key={title}
            className="relative flex flex-1 items-center gap-5 md:flex-col md:text-center"
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 * i, duration: 0.4 }}
          >
            <div className="relative shrink-0">
              <SmartImage src={M.ui(photos[i])} alt={title} className="h-[120px] w-[120px] rounded-full border-2 border-saroy-gold" />
              <span className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-saroy-gold font-display text-lg font-bold text-saroy-black">{i + 1}</span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-display text-h4">{title}</h3>
              <p className="text-sm text-saroy-muted">{uz.home.stepsText[i]}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
