import React, { useState, useEffect, useCallback, useMemo } from 'react';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger 
} from '../ui/sheet';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter
} from '../ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '../ui/dropdown-menu';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { getWidgetComponent, getWidgetIcon, WIDGET_COMPONENTS } from './WidgetLibrary';
import {
  Plus, Settings, Save, Layout, Grid, Grip, Trash2, RotateCcw, Download, Upload,
  ChevronDown, MoreVertical, Lock, Unlock, Eye, EyeOff, Maximize2, Minimize2,
  Copy, Layers, BookOpen, Sparkles, X
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Widget wrapper component
const WidgetCard = ({ 
  widget, 
  onRemove, 
  onConfigure, 
  isEditMode, 
  onToggleLock,
  onMaximize 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const WidgetContent = getWidgetComponent(widget.type);
  const Icon = getWidgetIcon(widget.icon);

  return (
    <div 
      className="h-full rounded-xl overflow-hidden flex flex-col"
      style={{ 
        backgroundColor: '#1C1C1E',
        border: isEditMode ? '2px dashed rgba(94,92,230,0.5)' : '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.3)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Widget Header */}
      <div 
        className="flex items-center justify-between px-3 py-2 cursor-move"
        style={{ 
          backgroundColor: '#2C2C2E',
          borderBottom: '1px solid rgba(255,255,255,0.05)'
        }}
      >
        <div className="flex items-center gap-2">
          {isEditMode && <Grip className="h-4 w-4" style={{ color: '#8E8E93' }} />}
          <Icon className="h-4 w-4" style={{ color: '#5E5CE6' }} />
          <span className="text-sm font-medium truncate" style={{ color: '#FFFFFF' }}>
            {widget.title}
          </span>
          {widget.locked && <Lock className="h-3 w-3 text-yellow-400" />}
        </div>
        
        {(isHovered || isEditMode) && (
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <MoreVertical className="h-3 w-3" style={{ color: '#8E8E93' }} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40" style={{ backgroundColor: '#2C2C2E', border: '1px solid rgba(255,255,255,0.1)' }}>
                <DropdownMenuLabel style={{ color: '#8E8E93' }}>Widget Actions</DropdownMenuLabel>
                <DropdownMenuSeparator style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
                <DropdownMenuItem onClick={() => onMaximize(widget.id)} style={{ color: '#FFFFFF' }}>
                  <Maximize2 className="h-4 w-4 mr-2" /> Maximize
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleLock(widget.id)} style={{ color: '#FFFFFF' }}>
                  {widget.locked ? <Unlock className="h-4 w-4 mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                  {widget.locked ? 'Unlock' : 'Lock'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onConfigure(widget)} style={{ color: '#FFFFFF' }}>
                  <Settings className="h-4 w-4 mr-2" /> Configure
                </DropdownMenuItem>
                <DropdownMenuSeparator style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
                <DropdownMenuItem onClick={() => onRemove(widget.id)} style={{ color: '#FF453A' }}>
                  <Trash2 className="h-4 w-4 mr-2" /> Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
      
      {/* Widget Content */}
      <div className="flex-1 overflow-hidden">
        <WidgetContent config={widget.config || {}} widgetType={widget.type} />
      </div>
    </div>
  );
};

// Widget Library Panel
const WidgetLibraryPanel = ({ widgets, onAddWidget, onClose }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const categories = useMemo(() => {
    const cats = new Set(widgets.map(w => w.category));
    return ['all', ...Array.from(cats)];
  }, [widgets]);

  const filteredWidgets = useMemo(() => {
    return widgets.filter(w => {
      const matchSearch = w.name.toLowerCase().includes(search.toLowerCase()) ||
                         w.description?.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === 'all' || w.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [widgets, search, selectedCategory]);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 space-y-4">
        <Input
          placeholder="Search widgets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-[#2C2C2E] border-white/10 text-white"
        />
        
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            {categories.map(cat => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                className={`cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat 
                    ? 'bg-[#5E5CE6] text-white' 
                    : 'bg-transparent text-gray-400 hover:text-white'
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Badge>
            ))}
          </div>
        </ScrollArea>
      </div>
      
      <ScrollArea className="flex-1 px-4">
        <div className="grid grid-cols-2 gap-3 pb-4">
          {filteredWidgets.map(widget => {
            const Icon = getWidgetIcon(widget.icon);
            return (
              <div
                key={widget.id}
                className="p-3 rounded-lg cursor-pointer transition-all hover:scale-105"
                style={{ 
                  backgroundColor: '#2C2C2E',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
                onClick={() => onAddWidget(widget)}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-5 w-5" style={{ color: '#5E5CE6' }} />
                  <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>
                    {widget.name}
                  </span>
                </div>
                <p className="text-xs" style={{ color: '#8E8E93' }}>
                  {widget.description}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {widget.default_size?.w}x{widget.default_size?.h}
                  </Badge>
                  {widget.refreshable && (
                    <Badge variant="outline" className="text-xs text-green-400">
                      Live
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};

// Layout Presets Panel
const LayoutPresetsPanel = ({ presets, onApplyPreset, currentLayout }) => {
  return (
    <div className="p-4 space-y-4">
      <h3 className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Preset Layouts</h3>
      <div className="space-y-3">
        {presets.map(preset => (
          <div
            key={preset.name}
            className="p-3 rounded-lg cursor-pointer transition-all hover:bg-[#3C3C3E]"
            style={{ 
              backgroundColor: currentLayout === preset.name ? '#5E5CE620' : '#2C2C2E',
              border: currentLayout === preset.name ? '1px solid #5E5CE6' : '1px solid rgba(255,255,255,0.1)'
            }}
            onClick={() => onApplyPreset(preset)}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>
                {preset.name}
              </span>
              {currentLayout === preset.name && (
                <Badge className="bg-[#5E5CE6]">Active</Badge>
              )}
            </div>
            <p className="text-xs" style={{ color: '#8E8E93' }}>
              {preset.widgets?.length || 0} widgets
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Main Dashboard Customizer
const DashboardCustomizer = ({ onLayoutChange }) => {
  const [widgets, setWidgets] = useState([]);
  const [layout, setLayout] = useState([]);
  const [widgetLibrary, setWidgetLibrary] = useState([]);
  const [layoutPresets, setLayoutPresets] = useState([]);
  const [savedLayouts, setSavedLayouts] = useState([]);
  const [currentLayoutName, setCurrentLayoutName] = useState('Default');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isWidgetPanelOpen, setIsWidgetPanelOpen] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [newLayoutName, setNewLayoutName] = useState('');
  const [maximizedWidget, setMaximizedWidget] = useState(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  
  const userId = localStorage.getItem('userId') || 'default';

  // Fetch widget library
  useEffect(() => {
    const fetchWidgetLibrary = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dashboard/widget-library`);
        if (res.ok) {
          const data = await res.json();
          setWidgetLibrary(data.widgets || []);
          setLayoutPresets(data.default_layouts || []);
        }
      } catch (e) {
        console.error('Failed to fetch widget library:', e);
      }
    };
    fetchWidgetLibrary();
  }, []);

  // Fetch saved layouts
  useEffect(() => {
    const fetchSavedLayouts = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dashboard/layouts/${userId}`);
        if (res.ok) {
          const data = await res.json();
          setSavedLayouts(data.layouts || []);
        }
      } catch (e) {
        console.error('Failed to fetch saved layouts:', e);
      }
    };
    fetchSavedLayouts();
  }, [userId]);

  // Fetch active layout
  useEffect(() => {
    const fetchActiveLayout = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dashboard/active-layout/${userId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.layout?.widgets?.length) {
            setWidgets(data.layout.widgets);
            setLayout(data.layout.grid_layout || []);
            setCurrentLayoutName(data.layout.name || 'Default');
          } else {
            // Apply default layout
            applyDefaultLayout();
          }
        }
      } catch (e) {
        console.error('Failed to fetch active layout:', e);
        applyDefaultLayout();
      }
    };
    
    if (widgetLibrary.length > 0 && layoutPresets.length > 0) {
      fetchActiveLayout();
    }
  }, [userId, widgetLibrary, layoutPresets]);

  // Apply default layout
  const applyDefaultLayout = useCallback(() => {
    const defaultPreset = layoutPresets.find(p => p.name === 'Trader View') || layoutPresets[0];
    if (defaultPreset) {
      applyPreset(defaultPreset);
    }
  }, [layoutPresets]);

  // Handle container resize
  useEffect(() => {
    const updateWidth = () => {
      const container = document.getElementById('dashboard-container');
      if (container) {
        setContainerWidth(container.offsetWidth - 32);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Add widget
  const handleAddWidget = useCallback((widgetDef) => {
    const newWidget = {
      id: `widget-${Date.now()}`,
      type: widgetDef.id,
      title: widgetDef.name,
      icon: widgetDef.icon,
      config: widgetDef.default_config || {},
      locked: false
    };

    const newLayoutItem = {
      i: newWidget.id,
      x: 0,
      y: Infinity, // Places it at the bottom
      w: widgetDef.default_size?.w || 2,
      h: widgetDef.default_size?.h || 2,
      minW: widgetDef.min_size?.w || 1,
      minH: widgetDef.min_size?.h || 1,
    };

    setWidgets(prev => [...prev, newWidget]);
    setLayout(prev => [...prev, newLayoutItem]);
    setIsWidgetPanelOpen(false);
  }, []);

  // Remove widget
  const handleRemoveWidget = useCallback((widgetId) => {
    setWidgets(prev => prev.filter(w => w.id !== widgetId));
    setLayout(prev => prev.filter(l => l.i !== widgetId));
  }, []);

  // Toggle widget lock
  const handleToggleLock = useCallback((widgetId) => {
    setWidgets(prev => prev.map(w => 
      w.id === widgetId ? { ...w, locked: !w.locked } : w
    ));
    setLayout(prev => prev.map(l =>
      l.i === widgetId ? { ...l, static: !l.static } : l
    ));
  }, []);

  // Layout change handler
  const handleLayoutChange = useCallback((newLayout) => {
    setLayout(newLayout);
    if (onLayoutChange) {
      onLayoutChange({ widgets, layout: newLayout, name: currentLayoutName });
    }
  }, [widgets, currentLayoutName, onLayoutChange]);

  // Apply preset
  const applyPreset = useCallback((preset) => {
    const newWidgets = preset.widgets.map((w, i) => ({
      id: `widget-${Date.now()}-${i}`,
      type: w.type,
      title: widgetLibrary.find(wl => wl.id === w.type)?.name || w.type,
      icon: widgetLibrary.find(wl => wl.id === w.type)?.icon || 'Grid',
      config: w.config || {},
      locked: false
    }));

    const newLayout = preset.widgets.map((w, i) => ({
      i: `widget-${Date.now()}-${i}`,
      x: w.x || 0,
      y: w.y || 0,
      w: w.w || 2,
      h: w.h || 2,
      minW: 1,
      minH: 1
    }));

    setWidgets(newWidgets);
    setLayout(newLayout);
    setCurrentLayoutName(preset.name);
  }, [widgetLibrary]);

  // Save current layout
  const handleSaveLayout = useCallback(async () => {
    if (!newLayoutName.trim()) return;

    const layoutData = {
      name: newLayoutName,
      widgets: widgets.map((w, i) => ({
        type: w.type,
        config: w.config,
        x: layout[i]?.x || 0,
        y: layout[i]?.y || 0,
        w: layout[i]?.w || 2,
        h: layout[i]?.h || 2
      })),
      grid_layout: layout,
      is_active: true
    };

    try {
      const res = await fetch(`${API_BASE}/api/dashboard/layouts/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(layoutData)
      });
      
      if (res.ok) {
        const saved = await res.json();
        setSavedLayouts(prev => [...prev, saved.layout]);
        setCurrentLayoutName(newLayoutName);
        setIsSaveDialogOpen(false);
        setNewLayoutName('');
      }
    } catch (e) {
      console.error('Failed to save layout:', e);
    }
  }, [newLayoutName, widgets, layout, userId]);

  // Reset to default
  const handleResetLayout = useCallback(() => {
    applyDefaultLayout();
  }, [applyDefaultLayout]);

  // Maximize widget
  const handleMaximizeWidget = useCallback((widgetId) => {
    setMaximizedWidget(widgetId === maximizedWidget ? null : widgetId);
  }, [maximizedWidget]);

  // Configure widget (placeholder)
  const handleConfigureWidget = useCallback((widget) => {
    console.log('Configure widget:', widget);
    // TODO: Open configuration dialog
  }, []);

  // Column count based on width
  const cols = useMemo(() => {
    if (containerWidth >= 1200) return 12;
    if (containerWidth >= 992) return 10;
    if (containerWidth >= 768) return 8;
    if (containerWidth >= 576) return 6;
    return 4;
  }, [containerWidth]);

  // Maximized widget view
  if (maximizedWidget) {
    const widget = widgets.find(w => w.id === maximizedWidget);
    if (widget) {
      return (
        <div className="fixed inset-0 z-50 p-4" style={{ backgroundColor: '#000000E6' }}>
          <div className="h-full rounded-xl overflow-hidden" style={{ backgroundColor: '#1C1C1E' }}>
            <WidgetCard
              widget={widget}
              isEditMode={false}
              onRemove={() => {}}
              onConfigure={() => {}}
              onToggleLock={() => {}}
              onMaximize={handleMaximizeWidget}
            />
          </div>
          <Button
            className="absolute top-6 right-6"
            variant="outline"
            onClick={() => setMaximizedWidget(null)}
          >
            <Minimize2 className="h-4 w-4 mr-2" /> Exit Fullscreen
          </Button>
        </div>
      );
    }
  }

  return (
    <div id="dashboard-container" className="h-full">
      {/* Toolbar */}
      <div 
        className="flex items-center justify-between p-4 mb-4 rounded-xl"
        style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold" style={{ color: '#FFFFFF' }}>
            {currentLayoutName}
          </h2>
          <Badge variant="outline">{widgets.length} widgets</Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Add Widget Button */}
          <Sheet open={isWidgetPanelOpen} onOpenChange={setIsWidgetPanelOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> Add Widget
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[400px] p-0" style={{ backgroundColor: '#1C1C1E' }}>
              <SheetHeader className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <SheetTitle style={{ color: '#FFFFFF' }}>Widget Library</SheetTitle>
                <SheetDescription style={{ color: '#8E8E93' }}>
                  Choose widgets to add to your dashboard
                </SheetDescription>
              </SheetHeader>
              <WidgetLibraryPanel 
                widgets={widgetLibrary} 
                onAddWidget={handleAddWidget}
                onClose={() => setIsWidgetPanelOpen(false)}
              />
            </SheetContent>
          </Sheet>

          {/* Layout Presets Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Layout className="h-4 w-4" /> Layouts <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" style={{ backgroundColor: '#2C2C2E', border: '1px solid rgba(255,255,255,0.1)' }}>
              <DropdownMenuLabel style={{ color: '#8E8E93' }}>Presets</DropdownMenuLabel>
              {layoutPresets.map(preset => (
                <DropdownMenuItem 
                  key={preset.name} 
                  onClick={() => applyPreset(preset)}
                  style={{ color: '#FFFFFF' }}
                >
                  <Sparkles className="h-4 w-4 mr-2 text-purple-400" />
                  {preset.name}
                </DropdownMenuItem>
              ))}
              
              {savedLayouts.length > 0 && (
                <>
                  <DropdownMenuSeparator style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
                  <DropdownMenuLabel style={{ color: '#8E8E93' }}>Saved Layouts</DropdownMenuLabel>
                  {savedLayouts.map(saved => (
                    <DropdownMenuItem 
                      key={saved.id} 
                      onClick={() => applyPreset(saved)}
                      style={{ color: '#FFFFFF' }}
                    >
                      <BookOpen className="h-4 w-4 mr-2 text-blue-400" />
                      {saved.name}
                    </DropdownMenuItem>
                  ))}
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Edit Mode Toggle */}
          <Button
            variant={isEditMode ? 'default' : 'outline'}
            size="sm"
            className={`gap-2 ${isEditMode ? 'bg-[#5E5CE6]' : ''}`}
            onClick={() => setIsEditMode(!isEditMode)}
          >
            <Settings className="h-4 w-4" /> {isEditMode ? 'Done' : 'Edit'}
          </Button>

          {/* Save Layout Dialog */}
          <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Save className="h-4 w-4" /> Save
              </Button>
            </DialogTrigger>
            <DialogContent style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}>
              <DialogHeader>
                <DialogTitle style={{ color: '#FFFFFF' }}>Save Layout</DialogTitle>
                <DialogDescription style={{ color: '#8E8E93' }}>
                  Save your current dashboard layout for future use
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Label htmlFor="layout-name" style={{ color: '#FFFFFF' }}>Layout Name</Label>
                <Input
                  id="layout-name"
                  value={newLayoutName}
                  onChange={(e) => setNewLayoutName(e.target.value)}
                  placeholder="My Custom Layout"
                  className="mt-2 bg-[#2C2C2E] border-white/10 text-white"
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsSaveDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveLayout} className="bg-[#5E5CE6]">
                  Save Layout
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Reset Button */}
          <Button variant="ghost" size="icon" onClick={handleResetLayout}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Grid Layout */}
      {widgets.length > 0 ? (
        <GridLayout
          className="layout"
          layout={layout}
          cols={cols}
          rowHeight={100}
          width={containerWidth}
          onLayoutChange={handleLayoutChange}
          isDraggable={isEditMode}
          isResizable={isEditMode}
          compactType="vertical"
          preventCollision={false}
          margin={[12, 12]}
          containerPadding={[0, 0]}
        >
          {widgets.map(widget => (
            <div key={widget.id}>
              <WidgetCard
                widget={widget}
                isEditMode={isEditMode}
                onRemove={handleRemoveWidget}
                onConfigure={handleConfigureWidget}
                onToggleLock={handleToggleLock}
                onMaximize={handleMaximizeWidget}
              />
            </div>
          ))}
        </GridLayout>
      ) : (
        <div 
          className="flex flex-col items-center justify-center py-20 rounded-xl"
          style={{ backgroundColor: '#1C1C1E', border: '2px dashed rgba(255,255,255,0.1)' }}
        >
          <Grid className="h-12 w-12 mb-4" style={{ color: '#8E8E93' }} />
          <h3 className="text-lg font-medium mb-2" style={{ color: '#FFFFFF' }}>
            No Widgets Added
          </h3>
          <p className="text-sm mb-4" style={{ color: '#8E8E93' }}>
            Add widgets to customize your dashboard
          </p>
          <Button onClick={() => setIsWidgetPanelOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Add Your First Widget
          </Button>
        </div>
      )}
    </div>
  );
};

export default DashboardCustomizer;
