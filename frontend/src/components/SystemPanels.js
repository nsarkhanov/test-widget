import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Activity, Zap, AlertTriangle, Info, Settings, Clock, ChevronRight } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function SystemPanels({ logs, automations, onToggleAutomation }) {
  return (
    <div className="bg-white rounded-2xl border border-black/[0.04] p-4 hover:shadow-lg transition-all duration-300" data-testid="system-panels">
      <Tabs defaultValue="logs" className="w-full">
        <TabsList className="bg-[#F2F2F7] p-0.5 rounded-lg mb-3 w-full sm:w-auto">
          <TabsTrigger value="logs" className="rounded-md text-[10px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-1" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="tab-trigger-logs">
            <Activity className="w-3 h-3 mr-1.5" strokeWidth={2} />Activity Logs
          </TabsTrigger>
          <TabsTrigger value="automations" className="rounded-md text-[10px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-1" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="tab-trigger-automations">
            <Zap className="w-3 h-3 mr-1.5" strokeWidth={2} />Automations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="logs" data-testid="tab-content-logs">
          <ScrollArea className="h-[250px]">
            <div className="space-y-0.5">
              {logs.map((log, i) => <LogEntry key={log.id || i} log={log} />)}
              {logs.length === 0 && <p className="text-xs text-[#8E8E93] text-center py-6">No logs</p>}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="automations" data-testid="tab-content-automations">
          <ScrollArea className="h-[250px]">
            <div className="space-y-2">
              {automations.map((a) => <AutoItem key={a.id} automation={a} onToggle={onToggleAutomation} />)}
              {automations.length === 0 && <p className="text-xs text-[#8E8E93] text-center py-6">No automations</p>}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LogEntry({ log }) {
  const cfgs = {
    alert: { icon: AlertTriangle, color: '#FF3B30', bg: 'bg-[#FF3B30]/10' },
    action: { icon: Settings, color: '#007AFF', bg: 'bg-[#007AFF]/10' },
    info: { icon: Info, color: '#8E8E93', bg: 'bg-[#8E8E93]/10' },
  };
  const cfg = cfgs[log.type] || cfgs.info;
  const Icon = cfg.icon;
  const timeAgo = (() => { try { return formatDistanceToNow(parseISO(log.timestamp), { addSuffix: true }); } catch { return ''; } })();

  return (
    <div className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-[#F2F2F7] transition-colors" data-testid={`log-entry-${log.id}`}>
      <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.bg}`}>
        <Icon className="w-3 h-3" style={{ color: cfg.color }} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-[#1C1C1E] leading-snug" style={{ fontFamily: 'Manrope, sans-serif' }}>{log.message}</p>
        <p className="text-[9px] text-[#8E8E93] mt-0.5 flex items-center gap-0.5">
          <Clock className="w-2 h-2 inline" strokeWidth={2} />{timeAgo}
        </p>
      </div>
    </div>
  );
}

function AutoItem({ automation, onToggle }) {
  return (
    <div className={`rounded-lg border p-3 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-sm ${automation.enabled ? 'border-black/[0.04] bg-white' : 'border-black/[0.02] bg-[#F2F2F7]/50'}`} data-testid={`automation-item-${automation.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Zap className={`w-3 h-3 flex-shrink-0 ${automation.enabled ? 'text-[#FFCC00]' : 'text-[#8E8E93]'}`} strokeWidth={2} />
            <h4 className={`text-xs font-bold truncate ${automation.enabled ? 'text-[#1C1C1E]' : 'text-[#8E8E93]'}`} style={{ fontFamily: 'Outfit, sans-serif' }}>
              {automation.name}
            </h4>
          </div>
          <p className="text-[10px] text-[#8E8E93] mb-1.5 line-clamp-1" style={{ fontFamily: 'Manrope, sans-serif' }}>{automation.description}</p>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" className="text-[8px] bg-[#F2F2F7] text-[#8E8E93] border-0 rounded-full font-medium px-1.5 py-0">
              <ChevronRight className="w-2 h-2 mr-0.5" />{automation.trigger}
            </Badge>
            <Badge variant="secondary" className="text-[8px] bg-[#F2F2F7] text-[#8E8E93] border-0 rounded-full font-medium px-1.5 py-0">
              <Zap className="w-2 h-2 mr-0.5" />{automation.action}
            </Badge>
          </div>
        </div>
        <Switch checked={automation.enabled} onCheckedChange={(c) => onToggle(automation.id, c)} data-testid={`automation-toggle-${automation.id}`} />
      </div>
    </div>
  );
}
