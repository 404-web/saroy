import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, FileText, Send, UploadCloud, X } from 'lucide-react';
import clsx from 'clsx';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import PhoneInput, { toE164 } from '../../pages/public/auth/PhoneInput';
import { useApplyMutation } from '../../features/hiring/hiringApi';
import { errMsg } from '../../app/api';
import { uz } from '../../locales/uz';

const MB = 1024 * 1024;

export default function ApplyForm({ vacancy }) {
  const [f, setF] = useState({ fullName: '', phone: '', age: '', experienceYears: '0', about: '' });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [drag, setDrag] = useState(false);
  const [done, setDone] = useState(false);
  const input = useRef(null);
  const [apply, { isLoading }] = useApplyMutation();

  const pick = (fl) => {
    if (!fl) return;
    if (fl.type !== 'application/pdf') { setErrors((e) => ({ ...e, cv: 'Faqat PDF fayl qabul qilinadi' })); return; }
    if (fl.size > 5 * MB) { setErrors((e) => ({ ...e, cv: 'Fayl 5 MB dan katta' })); return; }
    setErrors((e) => ({ ...e, cv: undefined }));
    setFile(fl);
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (f.fullName.trim().length < 2) errs.fullName = 'Ismni kiriting';
    if (toE164(f.phone).length !== 13) errs.phone = "Telefon raqami to'liq emas";
    if (f.age && (Number(f.age) < 16 || Number(f.age) > 70)) errs.age = '16–70 oralig\'ida';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const form = new FormData();
    form.append('fullName', f.fullName.trim());
    form.append('phone', toE164(f.phone));
    if (f.age) form.append('age', f.age);
    form.append('experienceYears', f.experienceYears || '0');
    if (f.about.trim()) form.append('about', f.about.trim());
    if (file) form.append('cv', file);
    try { await apply({ id: vacancy.id, form }).unwrap(); setDone(true); } catch (err) { setErrors({ form: errMsg(err) }); }
  };

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card flex flex-col items-center gap-4 p-10 text-center">
        <CheckCircle2 className="h-16 w-16 text-saroy-gold" />
        <h2 className="font-display text-h3">{uz.careers.success}</h2>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 p-6" noValidate>
      <h2 className="font-display text-h3">{uz.careers.apply}</h2>
      <Input label={uz.auth.fullName} value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} error={errors.fullName} required />
      <PhoneInput value={f.phone} onChange={(v) => setF({ ...f, phone: v })} error={errors.phone} />
      <div className="flex gap-3">
        <Input className="flex-1" type="number" min={16} max={70} label={uz.careers.age} value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} error={errors.age} />
        <Input className="flex-1" type="number" min={0} max={50} label={uz.careers.experience} value={f.experienceYears} onChange={(e) => setF({ ...f, experienceYears: e.target.value })} />
      </div>
      <Textarea label={uz.careers.about} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} maxLength={1000} rows={4} />
      <div>
        <span className="mb-1.5 block text-sm font-medium">{uz.careers.cv}</span>
        {file ? (
          <div className="flex items-center gap-3 rounded-ctl border border-saroy-gold/50 bg-saroy-gold/5 p-3">
            <FileText className="h-8 w-8 text-saroy-gold" />
            <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{file.name}</div><div className="text-xs text-saroy-muted">{(file.size / MB).toFixed(2)} MB</div></div>
            <button type="button" onClick={() => setFile(null)} aria-label="Faylni olib tashlash" className="rounded p-1.5 text-saroy-muted hover:text-saroy-terra"><X className="h-4 w-4" /></button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
            className={clsx('flex w-full flex-col items-center gap-2 rounded-ctl border-2 border-dashed p-6 text-sm transition', drag ? 'border-saroy-gold bg-saroy-gold/10' : 'border-saroy-line hover:border-saroy-gold/50')}
          >
            <UploadCloud className="h-8 w-8 text-saroy-gold" />{uz.careers.cvDrop}
          </button>
        )}
        <input ref={input} type="file" accept="application/pdf" className="hidden" onChange={(e) => pick(e.target.files[0])} />
        {errors.cv && <p className="mt-1 text-sm text-saroy-terra" role="alert">{errors.cv}</p>}
      </div>
      {errors.form && <p role="alert" className="rounded-ctl border border-saroy-terra/50 bg-saroy-terra/10 px-4 py-3 text-sm text-[#E58C76]">{errors.form}</p>}
      <Button type="submit" size="lg" icon={Send} loading={isLoading} full>{uz.careers.send}</Button>
    </form>
  );
}
