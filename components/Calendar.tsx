'use client';

import React, { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where 
} from 'firebase/firestore';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  User,
  MoreVertical,
  Menu,
  Search,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

interface Event {
  id: string;
  title: string;
  time: string;
  type: 'meeting' | 'call' | 'task';
  contact: string;
  date: number; // Day of month for demo
}

const initialEvents: Event[] = [
  { id: '1', title: 'Acme Corp Strategy', time: '10:00 AM', type: 'meeting', contact: 'John Doe', date: 15 },
  { id: '2', title: 'Follow up call', time: '02:30 PM', type: 'call', contact: 'Sarah Smith', date: 15 },
  { id: '3', title: 'Contract Review', time: '09:00 AM', type: 'task', contact: 'TechSolutions', date: 18 },
  { id: '4', title: 'Quarterly Sync', time: '11:00 AM', type: 'meeting', contact: 'Mike Johnson', date: 22 },
];

export function Calendar() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, 'events'), where('ownerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setEvents(eventsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'events');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.contact.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const eventsForSelectedDate = filteredEvents.filter(e => e.date === selectedDate);

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !auth.currentUser) return;

    const eventData = {
      ...editingEvent,
      ownerId: auth.currentUser.uid,
      updatedAt: new Date().toISOString()
    };

    try {
      if (editingEvent.id === 'new') {
        // @ts-ignore
        const { id, ...rest } = eventData;
        await addDoc(collection(db, 'events'), rest);
        showToast("Event created", "success");
      } else {
        const eventRef = doc(db, 'events', editingEvent.id);
        await updateDoc(eventRef, eventData);
        showToast("Event updated", "success");
      }
      setEditingEvent(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'events');
    }
  };

  const handleDeleteEvent = async (id: any) => {
    try {
      await deleteDoc(doc(db, 'events', id));
      setEditingEvent(null);
      showToast("Event deleted", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
    }
  };

  const handleNewEvent = () => {
    setEditingEvent({
      id: 'new',
      title: '',
      time: '12:00 PM',
      type: 'meeting',
      contact: '',
      date: selectedDate
    });
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
    showToast("Navigated to next month", "info");
  };
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
    showToast("Navigated to previous month", "info");
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] h-screen overflow-hidden relative">
      {/* Edit Modal */}
      <AnimatePresence>
        {editingEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">{t('calendar.editTitle')}</h3>
                <button 
                  onClick={() => setEditingEvent(null)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleSaveEvent} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('calendar.labelTitle')}</label>
                  <input 
                    type="text" 
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('calendar.labelTime')}</label>
                    <input 
                      type="text" 
                      value={editingEvent.time}
                      onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('calendar.labelType')}</label>
                    <select 
                      value={editingEvent.type}
                      onChange={(e) => setEditingEvent({ ...editingEvent, type: e.target.value as any })}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    >
                      <option value="meeting">Meeting</option>
                      <option value="call">Call</option>
                      <option value="task">Task</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('calendar.labelContact')}</label>
                  <input 
                    type="text" 
                    value={editingEvent.contact}
                    onChange={(e) => setEditingEvent({ ...editingEvent, contact: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setEditingEvent(null)}
                    className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-all"
                  >
                    {t('calendar.cancel')}
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                  >
                    {t('calendar.save')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="p-8 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Activity Calendar</h2>
          <p className="text-gray-500 text-sm">Schedule and manage your sales activities.</p>
        </div>
        <button 
          onClick={handleNewEvent}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          New Event
        </button>
      </header>

      {/* Search & Tools */}
      <div className="px-8 py-4 flex items-center gap-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <button 
          onClick={() => showToast("Menu opened", "info")}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search events, contacts..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
        <button 
          onClick={() => showToast("More options", "info")}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
        <div className="ml-auto flex items-center gap-2 bg-white p-1 rounded-xl border border-gray-200">
          <button 
            onClick={() => {
              setView('month');
              showToast("Month view active", "info");
            }}
            className={cn(
              "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
              view === 'month' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-900"
            )}
          >
            Month
          </button>
          <button 
            onClick={() => {
              setView('week');
              showToast("Week view coming soon", "info");
            }}
            className={cn(
              "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
              view === 'week' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-900"
            )}
          >
            Week
          </button>
          <button 
            onClick={() => {
              setView('day');
              showToast("Day view coming soon", "info");
            }}
            className={cn(
              "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all",
              view === 'day' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-900"
            )}
          >
            Day
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Calendar Grid */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 flex items-center justify-between border-b border-gray-50">
              <h3 className="text-lg font-bold text-gray-900">{months[currentMonth]} {currentYear}</h3>
              <div className="flex gap-2">
                <button 
                  onClick={prevMonth}
                  className="p-2 hover:bg-gray-50 rounded-xl transition-colors border border-gray-100"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <button 
                  onClick={nextMonth}
                  className="p-2 hover:bg-gray-50 rounded-xl transition-colors border border-gray-100"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {view === 'month' ? (
              <>
                <div className="grid grid-cols-7 border-b border-gray-50">
                  {daysOfWeek.map(day => (
                    <div key={day} className="py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-widest">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7">
                  {Array.from({ length: 35 }).map((_, i) => {
                    const day = i - 2; // Offset for April 2026 starting on Wednesday
                    const isCurrentMonth = day > 0 && day <= 30;
                    const hasEvents = events.some(e => e.date === day);
                    const isSelected = selectedDate === day;

                    return (
                      <button
                        key={i}
                        disabled={!isCurrentMonth}
                        onClick={() => isCurrentMonth && setSelectedDate(day)}
                        className={cn(
                          "h-32 p-3 border-r border-b border-gray-50 text-left transition-all relative group",
                          !isCurrentMonth && "bg-gray-50/50",
                          isCurrentMonth && "hover:bg-blue-50/30",
                          isSelected && "bg-blue-50/50"
                        )}
                      >
                        <span className={cn(
                          "text-sm font-bold",
                          isCurrentMonth ? "text-gray-700" : "text-gray-300",
                          isSelected && "text-blue-600"
                        )}>
                          {isCurrentMonth ? day : ''}
                        </span>
                        
                        {isCurrentMonth && hasEvents && (
                          <div className="mt-2 space-y-1">
                            {events.filter(e => e.date === day).slice(0, 2).map(event => (
                              <div 
                                key={event.id} 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingEvent(event);
                                }}
                                className={cn(
                                  "text-[10px] p-1 rounded-md truncate font-medium cursor-pointer hover:brightness-95 transition-all",
                                  event.type === 'meeting' ? "bg-blue-100 text-blue-700" : 
                                  event.type === 'call' ? "bg-emerald-100 text-emerald-700" : 
                                  "bg-amber-100 text-amber-700"
                                )}
                              >
                                {event.title}
                              </div>
                            ))}
                            {events.filter(e => e.date === day).length > 2 && (
                              <div className="text-[10px] text-gray-400 font-bold pl-1">
                                + {events.filter(e => e.date === day).length - 2} more
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : view === 'week' ? (
              <div className="p-8">
                <div className="grid grid-cols-7 gap-4">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const day = selectedDate - (new Date().getDay()) + i;
                    const dayEvents = events.filter(e => e.date === day);
                    return (
                      <div key={i} className="space-y-4">
                        <div className="text-center">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{daysOfWeek[i]}</p>
                          <p className={cn(
                            "text-lg font-black",
                            day === selectedDate ? "text-blue-600" : "text-gray-900"
                          )}>{day > 0 ? day : ''}</p>
                        </div>
                        <div className="space-y-2">
                          {dayEvents.map(event => (
                            <div 
                              key={event.id}
                              onClick={() => setEditingEvent(event)}
                              className={cn(
                                "p-2 rounded-xl text-[10px] font-bold cursor-pointer transition-all hover:scale-105",
                                event.type === 'meeting' ? "bg-blue-100 text-blue-700" : 
                                event.type === 'call' ? "bg-emerald-100 text-emerald-700" : 
                                "bg-amber-100 text-amber-700"
                              )}
                            >
                              {event.time} - {event.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-8 max-w-2xl mx-auto">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 bg-blue-600 rounded-3xl flex flex-col items-center justify-center text-white shadow-xl shadow-blue-200">
                    <span className="text-sm font-bold uppercase">{months[currentMonth].slice(0, 3)}</span>
                    <span className="text-3xl font-black leading-none">{selectedDate}</span>
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-gray-900">Daily Schedule</h4>
                    <p className="text-gray-500">{eventsForSelectedDate.length} Activities planned for today</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {eventsForSelectedDate.map(event => (
                    <div 
                      key={event.id}
                      onClick={() => setEditingEvent(event)}
                      className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-center gap-6 group cursor-pointer hover:bg-white hover:shadow-xl transition-all"
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center",
                        event.type === 'meeting' ? "bg-blue-100 text-blue-600" : 
                        event.type === 'call' ? "bg-emerald-100 text-emerald-600" : 
                        "bg-amber-100 text-amber-600"
                      )}>
                        <Clock className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-bold text-gray-900 text-lg">{event.title}</h5>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {event.time}
                          </span>
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <User className="w-3 h-3" /> {event.contact}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {eventsForSelectedDate.length === 0 && (
                    <div className="text-center py-12">
                      <CalendarIcon className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                      <p className="text-gray-400 font-bold">No activities scheduled for today.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Events */}
        <div className="w-96 bg-white border-l border-gray-200 p-8 overflow-y-auto">
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Selected Date</h3>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-600 rounded-2xl flex flex-col items-center justify-center text-white shadow-lg shadow-blue-200">
                <span className="text-xs font-bold uppercase">{months[currentMonth].slice(0, 3)}</span>
                <span className="text-xl font-black leading-none">{selectedDate}</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Thursday</h4>
                <p className="text-sm text-gray-500">{eventsForSelectedDate.length} Activities scheduled</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Schedule</h3>
            {eventsForSelectedDate.length > 0 ? (
              eventsForSelectedDate.map(event => (
                <div 
                  key={event.id} 
                  onClick={() => setEditingEvent(event)}
                  className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn(
                      "p-2 rounded-xl",
                      event.type === 'meeting' ? "bg-blue-100 text-blue-600" : 
                      event.type === 'call' ? "bg-emerald-100 text-emerald-600" : 
                      "bg-amber-100 text-amber-600"
                    )}>
                      <CalendarIcon className="w-4 h-4" />
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  <h5 className="font-bold text-gray-900 mb-1">{event.title}</h5>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {event.time}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <User className="w-3 h-3" />
                      {event.contact}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CalendarIcon className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-400 text-sm">No activities for this day.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
