import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export default function Pad({ active, current, beat, lesson, label, onClick, onHover }) {
  const pad = (
    <button
      className={cn('pad', active && 'on', current && 'now', beat && 'beat', lesson && 'lesson')}
      onClick={onClick} aria-pressed={active}
      aria-label={label + (lesson ? `, ${lesson.tag}` : '')}
      onMouseEnter={onHover} onFocus={onHover} />
  )
  if (!lesson) return pad
  return (
    <Tooltip>
      <TooltipTrigger asChild>{pad}</TooltipTrigger>
      <TooltipContent className="max-w-64">
        <b className="text-cyan-700">{lesson.tag}</b> · {lesson.text}
      </TooltipContent>
    </Tooltip>
  )
}
