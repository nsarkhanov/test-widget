import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Zap,
  AlertTriangle,
  Info,
  Settings,
  Clock,
  ChevronRight
} from "lucide-react";
import { format, parseISO, formatDistanceToNow } from "date-fns";

export default function SystemPanels({ logs, automations, onToggleAutomation }) {
  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-6 hover:shadow-lg transition-all duration-300"
      data-testid="system-panels"
    >
      <Tabs defaultValue="logs" className="w-full">
        <TabsList className="bg-[#F2F2F7] p-1 rounded-xl mb-5 w-full sm:w-auto">
          <TabsTrigger
            value="logs"
            className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm px-5"
            style={{ fontFamily: 'Manrope, sans-serif' }}
            data-testid="tab-trigger-logs"
          >
            <Activity className="w-3.5 h-3.5 mr-2" strokeWidth={2} />
            Activity Logs
          </TabsTrigger>
          <TabsTrigger
            value="automations"
            className="rounded-lg text-xs font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm px-5"
            style={{ fontFamily: 'Manrope, sans-serif' }}
            data-testid="tab-trigger-automations"
          >
            <Zap className="w-3.5 h-3.5 mr-2" strokeWidth={2} />
            Automations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="logs" data-testid="tab-content-logs">
          <ScrollArea className="h-[320px]">
            <div className="space-y-1">
              {logs.map((log, i) => (
                <LogEntry key={log.id || i} log={log} />
              ))}
              {logs.length === 0 && (
                <p className="text-sm text-[#8E8E93] text-center py-8" style={{ fontFamily: 'Manrope, sans-serif' }}>No activity logs</p>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="automations" data-testid="tab-content-automations">
          <ScrollArea className="h-[320px]">
            <div className="space-y-3">
              {automations.map((auto) => (
                <AutomationItem key={auto.id} automation={auto} onToggle={onToggleAutomation} />
              ))}
              {automations.length === 0 && (
                <p className="text-sm text-[#8E8E93] text-center py-8" style={{ fontFamily: 'Manrope, sans-serif' }}>No automations configured</p>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LogEntry({ log }) {
  const typeConfig = {
    alert: { icon: AlertTriangle, color: '#FF3B30', bg: 'bg-[#FF3B30]/10' },
    action: { icon: Settings, color: '#007AFF', bg: 'bg-[#007AFF]/10' },
    info: { icon: Info, color: '#8E8E93', bg: 'bg-[#8E8E93]/10' },
  };

  const config = typeConfig[log.type] || typeConfig.info;
  const Icon = config.icon;

  const timeAgo = (() => {
    try {
      return formatDistanceToNow(parseISO(log.timestamp), { addSuffix: true });
    } catch {
      return '';
    }
  })();

  return (
    <div
      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#F2F2F7] transition-colors cursor-default group"
      data-testid={`log-entry-${log.id}`}
    >
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${config.bg}`}>
        <Icon className="w-3.5 h-3.5" style={{ color: config.color }} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-[#1C1C1E] leading-relaxed" style={{ fontFamily: 'Manrope, sans-serif' }}>
          {log.message}
        </p>
        <p className="text-[10px] text-[#8E8E93] mt-0.5 flex items-center gap-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
          <Clock className="w-2.5 h-2.5 inline" strokeWidth={2} />
          {timeAgo}
        </p>
      </div>
    </div>
  );
}

function AutomationItem({ automation, onToggle }) {
  return (
    <div
      className={`rounded-xl border p-4 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-sm ${
        automation.enabled ? 'border-black/[0.04] bg-white' : 'border-black/[0.02] bg-[#F2F2F7]/50'
      }`}
      data-testid={`automation-item-${automation.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Zap className={`w-3.5 h-3.5 flex-shrink-0 ${automation.enabled ? 'text-[#FFCC00]' : 'text-[#8E8E93]'}`} strokeWidth={2} />
            <h4
              className={`text-sm font-bold truncate ${automation.enabled ? 'text-[#1C1C1E]' : 'text-[#8E8E93]'}`}
              style={{ fontFamily: 'Outfit, sans-serif' }}
            >
              {automation.name}
            </h4>
          </div>
          <p className="text-xs text-[#8E8E93] mb-2 line-clamp-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            {automation.description}
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-[10px] bg-[#F2F2F7] text-[#8E8E93] border-0 rounded-full font-medium">
              <ChevronRight className="w-2.5 h-2.5 mr-0.5" /> {automation.trigger}
            </Badge>
            <Badge variant="secondary" className="text-[10px] bg-[#F2F2F7] text-[#8E8E93] border-0 rounded-full font-medium">
              <Zap className="w-2.5 h-2.5 mr-0.5" /> {automation.action}
            </Badge>
          </div>
          {automation.last_triggered && (
            <p className="text-[10px] text-[#8E8E93] mt-2 flex items-center gap-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
              <Clock className="w-2.5 h-2.5" strokeWidth={2} />
              Last: {(() => {
                try { return formatDistanceToNow(parseISO(automation.last_triggered), { addSuffix: true }); }
                catch { return ''; }
              })()}
            </p>
          )}
        </div>
        <Switch
          checked={automation.enabled}
          onCheckedChange={(checked) => onToggle(automation.id, checked)}
          data-testid={`automation-toggle-${automation.id}`}
        />
      </div>
    </div>
  );
}
