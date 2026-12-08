import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import clsx from 'clsx';
import CandidateCard from './CandidateCard';

export const CAND_COLS = [
  { key: 'NEW', title: 'Yangi', tone: 'border-t-saroy-gold' },
  { key: 'REVIEWING', title: "Ko'rib chiqilmoqda", tone: 'border-t-[#5B8DB8]' },
  { key: 'INTERVIEW', title: 'Suhbat', tone: 'border-t-[#8B6BB8]' },
  { key: 'HIRED', title: 'Ishga olindi', tone: 'border-t-saroy-olive' },
  { key: 'REJECTED', title: 'Rad etildi', tone: 'border-t-saroy-terra' },
];

// Drag-and-drop with keyboard support from @hello-pangea/dnd (space to lift, arrows to move).
export default function CandidateKanban({ candidates, onMove, onOpen }) {
  const onDragEnd = ({ draggableId, destination, source }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    onMove(Number(draggableId), destination.droppableId);
  };
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-4 md:-mx-6 md:px-6">
        {CAND_COLS.map((col) => {
          const list = candidates.filter((c) => c.status === col.key);
          return (
            <Droppable key={col.key} droppableId={col.key}>
              {(p, s) => (
                <section ref={p.innerRef} {...p.droppableProps} className={clsx('flex min-h-[300px] w-[270px] shrink-0 flex-col gap-3 rounded-card border border-t-4 border-saroy-line p-3 transition xl:w-auto xl:flex-1', col.tone, s.isDraggingOver ? 'bg-saroy-gold/5' : 'bg-saroy-coal/40')} aria-label={col.title}>
                  <header className="flex items-center justify-between px-1"><h2 className="text-sm font-semibold uppercase tracking-wider text-saroy-muted">{col.title}</h2><span className="rounded-full bg-white/10 px-2 text-sm font-bold tabular">{list.length}</span></header>
                  {list.map((c, i) => (
                    <Draggable key={c.id} draggableId={String(c.id)} index={i} isDragDisabled={c.status === 'HIRED'}>
                      {(d, ds) => <div ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps}><CandidateCard c={c} onOpen={onOpen} dragging={ds.isDragging} /></div>}
                    </Draggable>
                  ))}
                  {p.placeholder}
                </section>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
}
