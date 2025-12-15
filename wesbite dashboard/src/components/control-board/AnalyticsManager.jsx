import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, Link as LinkIcon, Calendar as CalendarIcon, ArrowUpRight, FileText } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function AnalyticsManager() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [visits, setVisits] = useState([]);
  const [filterType, setFilterType] = useState('24h'); // '24h', '7d', 'month', 'custom'
  const [customDateRange, setCustomDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const getHostname = (url) => {
    if (!url || url === 'Direct') return 'Direct';
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace(/^www\./, '');
    } catch (e) {
      return 'Direct';
    }
  };

  // Calculate date range based on filter
  const getDateRange = () => {
    const end = new Date();
    let start = new Date();

    if (filterType === '24h') {
      start.setTime(end.getTime() - (24 * 60 * 60 * 1000));
    } else if (filterType === '7d') {
      start.setDate(end.getDate() - 7);
      start.setHours(0, 0, 0, 0);
    } else if (filterType === 'month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    } else if (filterType === 'custom') {
      start = new Date(customDateRange.start);
      end.setTime(new Date(customDateRange.end).getTime() + (24 * 60 * 60 * 1000) - 1); // End of selected day
    }
    
    return { start, end };
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    const { start, end } = getDateRange();

    try {
      const { data, error } = await supabase
        .from('visits')
        .select('created_at, referrer, path')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .not('path', 'like', '/control-board%') // Filter out all control-board pages
        .order('created_at', { ascending: true });

      if (error) throw error;
      setVisits(data || []);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error fetching analytics',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [filterType, customDateRange]);

  // Process data for chart
  const chartData = useMemo(() => {
    if (!visits.length) return [];

    const grouped = {};
    const { start, end } = getDateRange();
    
    // Initialize buckets
    if (filterType === '24h') {
      // Last 24 hours - bucket by hour
      for (let i = 0; i <= 23; i++) {
        const d = new Date(start.getTime() + (i * 60 * 60 * 1000));
        const key = d.toLocaleString('en-US', { hour: 'numeric', hour12: true });
        grouped[key] = { label: key, count: 0, timestamp: d.getTime() };
      }
    } else {
      // Days - bucket by date
      const current = new Date(start);
      while (current <= end) {
        const key = current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        grouped[key] = { label: key, count: 0, timestamp: current.getTime() };
        current.setDate(current.getDate() + 1);
      }
    }

    // Fill buckets
    visits.forEach(visit => {
      const visitDate = new Date(visit.created_at);
      let key;
      if (filterType === '24h') {
         key = visitDate.toLocaleString('en-US', { hour: 'numeric', hour12: true });
      } else {
         key = visitDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      
      if (grouped[key]) {
        grouped[key].count++;
      }
    });

    return Object.values(grouped).sort((a, b) => a.timestamp - b.timestamp);
  }, [visits, filterType]);

  // Process traffic sources
  const trafficSources = useMemo(() => {
    const counts = visits.reduce((acc, visit) => {
      const source = getHostname(visit.referrer);
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [visits]);

  // Process top pages
  const topPages = useMemo(() => {
    const counts = visits.reduce((acc, visit) => {
      let path = visit.path || '/';
      // Normalize path by removing trailing slash if not root
      if (path.length > 1 && path.endsWith('/')) {
        path = path.slice(0, -1);
      }
      acc[path] = (acc[path] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count);
  }, [visits]);

  const maxVisitors = Math.max(...chartData.map(d => d.count), 1);

  // Helper components
  const FilterButton = ({ type, label }) => (
    <Button
      variant={filterType === type ? "default" : "outline"}
      size="sm"
      onClick={() => setFilterType(type)}
      className="border-primary/20"
    >
      {label}
    </Button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-white">Website Analytics</h2>
        <div className="flex flex-wrap items-center gap-2">
          <FilterButton type="24h" label="Last 24 Hours" />
          <FilterButton type="7d" label="Last 7 Days" />
          <FilterButton type="month" label="This Month" />
          <FilterButton type="custom" label="Custom" />
        </div>
      </div>

      {filterType === 'custom' && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }} 
          animate={{ opacity: 1, height: 'auto' }}
          className="flex items-center gap-4 bg-primary/5 p-4 rounded-lg border border-primary/10"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm text-white/70">From:</span>
            <Input 
              type="date" 
              value={customDateRange.start} 
              onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="w-auto bg-black border-primary/30"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-white/70">To:</span>
            <Input 
              type="date" 
              value={customDateRange.end} 
              onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="w-auto bg-black border-primary/30"
            />
          </div>
        </motion.div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-black border border-primary/20 rounded-xl p-6 flex items-center gap-6">
          <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-white/70 text-sm font-medium">Total Visitors</p>
            {loading ? (
              <div className="h-8 w-24 bg-primary/10 animate-pulse rounded mt-1" />
            ) : (
              <p className="text-3xl font-bold text-white">{visits.length}</p>
            )}
            <p className="text-xs text-white/40 mt-1">Public page visits in selected period</p>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-black border border-primary/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">Traffic Overview</h3>
          {loading && <span className="text-xs text-primary animate-pulse">Updating...</span>}
        </div>
        
        <div className="h-64 w-full flex items-end gap-1 sm:gap-2">
          {loading && !chartData.length ? (
            <div className="w-full h-full flex items-center justify-center text-white/30">Loading chart data...</div>
          ) : chartData.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center text-white/30">No data for this period</div>
          ) : (
            chartData.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-black text-xs font-bold py-1 px-2 rounded pointer-events-none whitespace-nowrap z-10">
                  {item.count} Visits <br/> {item.label}
                </div>
                
                {/* Bar */}
                <div 
                  className="w-full bg-primary/30 hover:bg-primary/80 transition-all rounded-t-sm min-h-[4px]"
                  style={{ height: `${(item.count / maxVisitors) * 100}%` }}
                ></div>
                
                {/* Label - Only show some labels if too many */}
                <div className="mt-2 text-[10px] sm:text-xs text-white/40 rotate-90 sm:rotate-0 w-full text-center truncate h-6">
                  {(chartData.length > 14 && index % Math.ceil(chartData.length / 7) !== 0) ? '' : item.label}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Pages Table */}
        <div className="bg-black border border-primary/20 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-primary/20">
            <h3 className="text-xl font-bold text-white">Top Pages</h3>
          </div>
          
          {!visits.length ? (
             <div className="p-8 text-center text-white/50">No data available for this period.</div>
          ) : (
            <div className="divide-y divide-primary/10 max-h-[400px] overflow-y-auto">
              {topPages.map((page, index) => (
                <div key={index} className="p-4 flex items-center justify-between hover:bg-primary/5 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-primary/60 shrink-0"/>
                    <span className="text-white/90 font-medium truncate" title={page.path}>{page.path}</span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 ml-4">
                     <div className="hidden lg:block w-20 h-1.5 bg-primary/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${(page.count / visits.length) * 100}%` }}></div>
                     </div>
                     <span className="text-white font-bold w-12 text-right">{page.count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sources Table */}
        <div className="bg-black border border-primary/20 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-primary/20">
            <h3 className="text-xl font-bold text-white">Traffic Sources</h3>
          </div>
          
          {!visits.length ? (
             <div className="p-8 text-center text-white/50">No data available for this period.</div>
          ) : (
            <div className="divide-y divide-primary/10 max-h-[400px] overflow-y-auto">
              {trafficSources.map((source, index) => (
                <div key={index} className="p-4 flex items-center justify-between hover:bg-primary/5 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    {source.name === 'Direct' ? <ArrowUpRight className="w-4 h-4 text-primary/60 shrink-0"/> : <LinkIcon className="w-4 h-4 text-primary/60 shrink-0"/>}
                    <span className="text-white/90 font-medium truncate">{source.name}</span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 ml-4">
                     <div className="hidden lg:block w-20 h-1.5 bg-primary/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${(source.count / visits.length) * 100}%` }}></div>
                     </div>
                     <span className="text-white font-bold w-12 text-right">{source.count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsManager;