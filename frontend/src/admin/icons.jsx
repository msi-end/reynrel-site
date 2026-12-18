import React from 'react';
import {
  X, Plus, Trash2, Copy, Pencil, GripVertical, ChevronUp, ChevronDown, ExternalLink, Download, Upload, Search, LogOut, Menu,
  LayoutDashboard, Package, Briefcase, Inbox, Handshake, FileText, Tags, Image, Navigation, PanelTop, Palette, MessageSquare,
  Search as SearchIcon, Smartphone, FileCode2, ArrowRightLeft, Users, Settings, ShieldCheck, History, DatabaseBackup, KeyRound,
  Building2, RefreshCw, Eye, EyeOff, Check, AlertTriangle, Star, UserPlus, Send, MessageCircle, ChevronRight, Phone, Mail, Receipt, UserCog
} from 'lucide-react';
import { Icon as SiteIcon } from '../site/components/ui';

const A = {
  X, Plus, Trash2, Copy, Pencil, GripVertical, ChevronUp, ChevronDown, ExternalLink, Download, Upload, Search, LogOut, Menu,
  LayoutDashboard, Package, Briefcase, Inbox, Handshake, FileText, Tags, Image, Navigation, PanelTop, Palette, MessageSquare,
  SearchIcon, Smartphone, FileCode2, ArrowRightLeft, Users, Settings, ShieldCheck, History, DatabaseBackup, KeyRound,
  Building2, RefreshCw, Eye, EyeOff, Check, AlertTriangle, Star, UserPlus, Send, MessageCircle, ChevronRight, Phone, Mail, Receipt, UserCog
};

export function Icon({ name, size = 18, className }) {
  const C = A[name];
  if (C) return <C size={size} className={className} strokeWidth={1.75} aria-hidden="true" />;
  return <SiteIcon name={name} size={size} className={className} />;
}
