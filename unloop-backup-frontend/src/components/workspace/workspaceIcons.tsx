import {
  Activity,
  BookOpen,
  Brain,
  CircleHelp,
  FileSearch,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Network,
  Scale,
  ScanSearch,
  Settings,
  UserCircle,
} from 'lucide-react';
import type {WorkspaceIconName} from '@/src/types/investigation';

interface WorkspaceIconProps {
  name: WorkspaceIconName;
  className?: string;
}

/**
 * Maps semantic workspace navigation icon names to consistent Lucide icons.
 */
export function WorkspaceNavIcon({name, className = 'h-[18px] w-[18px] shrink-0'}: WorkspaceIconProps) {
  switch (name) {
    case 'scan-search':
      return <ScanSearch className={className} aria-hidden="true" />;
    case 'file-search':
      return <FileSearch className={className} aria-hidden="true" />;
    case 'brain':
      return <Brain className={className} aria-hidden="true" />;
    case 'heart-pulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'network':
      return <Network className={className} aria-hidden="true" />;
    case 'scale':
      return <Scale className={className} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={className} aria-hidden="true" />;
    case 'layout-dashboard':
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case 'settings':
      return <Settings className={className} aria-hidden="true" />;
    case 'circle-help':
      return <CircleHelp className={className} aria-hidden="true" />;
    case 'user-circle':
      return <UserCircle className={className} aria-hidden="true" />;
  }
}
