/**
 * HRHRDeskScreen.tsx
 * Dark-themed HR helpdesk matching the app's HR aesthetic (blue accent).
 * Hamburger menu opens the drawer. All ticket logic unchanged from admin version.
 *
 * CONFIRMED: PATCH /api/entities/TicketRequest/{id} — status, assigned_to, assigned_name, updated_by_name
 * ⚠️ UNVERIFIED: GET without email filter (all-tickets), agent list (hardcoded placeholder)
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

// ── Types ────────────────────────────────────────────────────────

interface ApiTicketRequest {
  id: string;
  ticket_code: string;
  title?: string;
  subject: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'assigned' | 'resolved' | 'closed';
  source?: string;
  assigned_to?: string;
  assigned_name?: string;
  employee_email: string;
  employee_name?: string;
  created_by: string;
  created_date?: string;
  updated_by_name?: string;
}

interface PatchTicketPayload {
  status?: ApiTicketRequest['status'];
  assigned_to?: string;
  assigned_name?: string;
  updated_by_name?: string;
}

interface Agent {
  email: string;
  name: string;
}

type FilterStatus = 'all' | 'open' | 'in_progress' | 'assigned' | 'resolved' | 'closed';

// ── Constants ────────────────────────────────────────────────────

const BASE_URL = 'https://hrms-backend-biit.onrender.com/api/entities';

const STATUS_OPTIONS: { label: string; value: ApiTicketRequest['status'] }[] = [
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Closed', value: 'closed' },
];

const FILTER_TABS: { label: string; value: FilterStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Resolved', value: 'resolved' },
];

/** ⚠️ UNVERIFIED — replace with real agent endpoint */
const PLACEHOLDER_AGENTS: Agent[] = [
  { email: 'hr@hansvl.com', name: 'HR User' },
  { email: 'admin@hansvl.com', name: 'Admin User' },
];

// ── Theme (HR blue) ─────────────────────────────────────────────
const ACCENT = '#0343a8';

const PRIORITY_COLOR: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
};

const STATUS_COLOR: Record<string, string> = {
  open: '#3B82F6',
  in_progress: '#8B5CF6',
  assigned: '#F59E0B',
  resolved: '#10B981',
  closed: '#6B7280',
};

// ── API ──────────────────────────────────────────────────────────

async function getAllTickets(): Promise<ApiTicketRequest[]> {
  const res = await fetch(`${BASE_URL}/TicketRequest`);
  if (!res.ok) throw new Error(`Failed to fetch tickets: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.data ?? [];
}

async function patchTicket(id: string, payload: PatchTicketPayload): Promise<ApiTicketRequest> {
  const res = await fetch(`${BASE_URL}/TicketRequest/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to update ticket: ${res.status}`);
  return res.json();
}

// ── Stats ─────────────────────────────────────────────────────────

interface HRStats { total: number; open: number; inProgress: number; assigned: number; resolved: number; }

function deriveStats(tickets: ApiTicketRequest[]): HRStats {
  return {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    assigned: tickets.filter(t => t.status === 'assigned').length,
    resolved: tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length,
  };
}

// ── Sub-components ────────────────────────────────────────────────

function StatCard({ label, value, color = ACCENT, C }: { label: string; value: number; color?: string; C: any }) {
  return (
    <View style={[styles.statCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder, borderTopColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: C.textSecondary }]}>{label}</Text>
    </View>
  );
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '22' }]}>
      <Text style={[styles.badgeText, { color }]}>{text.replace('_', ' ')}</Text>
    </View>
  );
}

function SimplePicker({ label, options, selectedValue, onSelect, C }: {
  label: string;
  options: { label: string; value: string }[];
  selectedValue: string;
  onSelect: (value: string) => void;
  C: any;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find(o => o.value === selectedValue);
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>{label}</Text>
      <TouchableOpacity style={[styles.pickerButton, { backgroundColor: C.cardBg2, borderColor: C.cardBorder }]} onPress={() => setOpen(v => !v)} activeOpacity={0.7}>
        <Text style={[styles.pickerButtonText, { color: C.textPrimary }]}>{selected?.label ?? 'Select…'}</Text>
        <Text style={[styles.pickerChevron, { color: C.textSecondary }]}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={[styles.pickerDropdown, { backgroundColor: C.cardBg2, borderColor: C.cardBorder }]}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.pickerOption, { borderBottomColor: C.cardBorder }, opt.value === selectedValue && [styles.pickerOptionSelected, { backgroundColor: C.pickerOptionSelectedBg }]]}
              onPress={() => { onSelect(opt.value); setOpen(false); }}>
              <Text style={[styles.pickerOptionText, { color: C.textPrimary }, opt.value === selectedValue && [styles.pickerOptionTextSelected, { color: ACCENT }]]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────

interface EditState {
  status: ApiTicketRequest['status'];
  assigned_to: string;
  assigned_name: string;
  note: string;
}

export default function HRHRDeskScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const user = useSelector((state: any) => state.auth?.user);
  const hrName: string = user?.name ?? user?.full_name ?? 'HR User';
  const { resolvedMode } = useTheme();
  const isLight = resolvedMode === 'light';

  const C = {
    bg: isLight ? '#F5F5F7' : '#0D0D0D',
    gradient: isLight
      ? (['#EAF1FB', '#F5F5F7', '#F5F5F7'] as const)
      : (['#000a1a', '#0D0D0D', '#0D0D0D'] as const),
    headerBg: isLight ? 'rgba(3,67,168,0.06)' : 'rgba(3,67,168,0.08)',
    headerBorder: isLight ? 'rgba(3,67,168,0.2)' : 'rgba(3,67,168,0.3)',
    hamburgerBg: isLight ? 'rgba(3,67,168,0.1)' : 'rgba(3,67,168,0.2)',
    hamburgerBorder: isLight ? 'rgba(3,67,168,0.2)' : 'rgba(3,67,168,0.3)',
    menuIconColor: isLight ? '#1A1A1A' : '#FFFFFF',
    textPrimary: isLight ? '#1A1A1A' : '#FFFFFF',
    textSecondary: isLight ? '#5A5A5A' : '#A0A0A0',
    textDim: isLight ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.5)',
    cardBg: isLight ? '#FFFFFF' : '#1A1A1A',
    cardBg2: isLight ? '#F5F5F7' : '#222222',
    cardBorder: isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)',
    onlineDotBorder: isLight ? '#F5F5F7' : '#0D0D0D',
    modalOverlayBg: 'rgba(0,0,0,0.7)',
    modalHandle: isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.15)',
    pickerOptionSelectedBg: isLight ? 'rgba(3,67,168,0.1)' : 'rgba(3,67,168,0.2)',
    summaryDescription: isLight ? 'rgba(0,0,0,0.65)' : 'rgba(255,255,255,0.7)',
    tabTextActive: '#FFF',
    saveButtonText: '#FFF',
  };

  const [tickets, setTickets] = useState<ApiTicketRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [selectedTicket, setSelectedTicket] = useState<ApiTicketRequest | null>(null);
  const [editState, setEditState] = useState<EditState>({ status: 'open', assigned_to: '', assigned_name: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const fetchTickets = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await getAllTickets();
      data.sort((a, b) => {
        const order = ['open', 'in_progress', 'assigned', 'resolved', 'closed'];
        const diff = order.indexOf(a.status) - order.indexOf(b.status);
        if (diff !== 0) return diff;
        return (b.created_date ?? '').localeCompare(a.created_date ?? '');
      });
      setTickets(data);
    } catch (err: any) {
      if (!silent) Alert.alert('Error', 'Could not load tickets.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);
  const onRefresh = useCallback(() => { setRefreshing(true); fetchTickets(true); }, [fetchTickets]);

  const filtered = activeFilter === 'all' ? tickets : tickets.filter(t => t.status === activeFilter);
  const stats = deriveStats(tickets);

  const openEdit = (ticket: ApiTicketRequest) => {
    setSelectedTicket(ticket);
    setEditState({ status: ticket.status, assigned_to: ticket.assigned_to ?? '', assigned_name: ticket.assigned_name ?? '', note: '' });
    setEditError('');
  };

  const closeEdit = () => { if (saving) return; setSelectedTicket(null); setEditError(''); };

  const handleSave = async () => {
    if (!selectedTicket) return;
    setSaving(true);
    setEditError('');
    try {
      const updated = await patchTicket(selectedTicket.id, {
        status: editState.status,
        assigned_to: editState.assigned_to || undefined,
        assigned_name: editState.assigned_name || undefined,
        updated_by_name: hrName,
      });
      setTickets(prev => prev.map(t => t.id === updated.id ? { ...t, ...updated } : t));
      setSelectedTicket(null);
      Alert.alert('Updated', `Ticket ${selectedTicket.ticket_code} updated.`);
    } catch (err: any) {
      setEditError(err?.message ?? 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickResolve = (ticket: ApiTicketRequest) => {
    Alert.alert('Mark as Resolved', `Resolve "${ticket.subject}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Resolve', onPress: async () => {
          try {
            const updated = await patchTicket(ticket.id, { status: 'resolved', updated_by_name: hrName });
            setTickets(prev => prev.map(t => t.id === updated.id ? { ...t, ...updated } : t));
          } catch { Alert.alert('Error', 'Could not resolve ticket.'); }
        },
      },
    ]);
  };

  const agentOptions = [
    { label: 'Unassigned', value: '' },
    ...PLACEHOLDER_AGENTS.map(a => ({ label: a.name, value: a.email })),
  ];

  const renderTicket = (ticket: ApiTicketRequest) => (
    <TouchableOpacity key={ticket.id} style={[styles.ticketCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]} onPress={() => openEdit(ticket)} activeOpacity={0.75}>
      <View style={styles.ticketTop}>
        <View style={styles.ticketTopLeft}>
          <Text style={[styles.ticketCode, { color: ACCENT }]}>{ticket.ticket_code}</Text>
          <Badge text={ticket.status} color={STATUS_COLOR[ticket.status] ?? '#6B7280'} />
        </View>
        <Badge text={ticket.priority} color={PRIORITY_COLOR[ticket.priority] ?? '#6B7280'} />
      </View>
      <Text style={[styles.ticketSubject, { color: C.textPrimary }]} numberOfLines={2}>{ticket.subject}</Text>
      <View style={styles.ticketMeta}>
        <Text style={[styles.ticketMetaText, { color: C.textSecondary }]}>{ticket.category} · {ticket.employee_name ?? ticket.employee_email}</Text>
        {ticket.assigned_name ? <Text style={styles.assignedTo}>→ {ticket.assigned_name}</Text> : null}
      </View>
      <View style={styles.ticketActions}>
        <TouchableOpacity style={styles.actionButtonPrimary} onPress={() => openEdit(ticket)} activeOpacity={0.8}>
          <Text style={styles.actionButtonPrimaryText}>Assign / Update</Text>
        </TouchableOpacity>
        {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
          <TouchableOpacity style={styles.actionButtonSecondary} onPress={() => handleQuickResolve(ticket)} activeOpacity={0.8}>
            <Text style={styles.actionButtonSecondaryText}>✓ Resolve</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      {/* Dark gradient background */}
      <LinearGradient colors={C.gradient as any} style={StyleSheet.absoluteFill} />

      {/* Header with hamburger */}
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: C.headerBg, borderBottomColor: C.headerBorder }]}>
        <TouchableOpacity
          style={[styles.hamburger, { backgroundColor: C.hamburgerBg, borderColor: C.hamburgerBorder }]}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          activeOpacity={0.7}>
          <MaterialCommunityIcons name="menu" size={24} color={C.menuIconColor} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: C.textPrimary }]}>HR Desk</Text>
          <Text style={styles.headerSub}>HR · All Tickets</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.onlineDot, { borderColor: C.onlineDotBorder }]} />
        </View>
      </View>

      {/* Stat cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.statsScroll, { borderBottomColor: C.cardBorder }]} contentContainerStyle={styles.statsContent}>
        <StatCard C={C} label="Total" value={stats.total} color={ACCENT} />
        <StatCard C={C} label="Open" value={stats.open} color="#3B82F6" />
        <StatCard C={C} label="In Progress" value={stats.inProgress} color="#8B5CF6" />
        <StatCard C={C} label="Assigned" value={stats.assigned} color="#F59E0B" />
        <StatCard C={C} label="Resolved" value={stats.resolved} color="#10B981" />
      </ScrollView>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.tabsScroll, { borderBottomColor: C.cardBorder }]} contentContainerStyle={styles.tabsContent}>
        {FILTER_TABS.map(tab => (
          <TouchableOpacity
            key={tab.value}
            style={[styles.tab, { backgroundColor: C.cardBg, borderColor: C.cardBorder }, activeFilter === tab.value && styles.tabActive]}
            onPress={() => setActiveFilter(tab.value)}
            activeOpacity={0.7}>
            <Text style={[styles.tabText, { color: C.textSecondary }, activeFilter === tab.value && [styles.tabTextActive, { color: C.tabTextActive }]]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Ticket list */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={[styles.loadingText, { color: C.textSecondary }]}>Loading tickets…</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
          showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🎫</Text>
              <Text style={[styles.emptyTitle, { color: C.textPrimary }]}>No tickets here</Text>
              <Text style={[styles.emptySubtitle, { color: C.textSecondary }]}>
                {activeFilter === 'all' ? 'No support tickets yet.' : `No "${activeFilter.replace('_', ' ')}" tickets.`}
              </Text>
            </View>
          ) : (
            filtered.map(renderTicket)
          )}
        </ScrollView>
      )}

      {/* Edit modal — dark sheet */}
      <Modal visible={!!selectedTicket} animationType="slide" transparent onRequestClose={closeEdit}>
        <KeyboardAvoidingView style={[styles.modalOverlay, { backgroundColor: C.modalOverlayBg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {selectedTicket && (
            <View style={[styles.modalSheet, { backgroundColor: C.cardBg, borderColor: C.headerBorder }]}>
              <View style={[styles.modalHandle, { backgroundColor: C.modalHandle }]} />
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalTitle, { color: C.textPrimary }]}>Update Ticket</Text>
                  <Text style={styles.modalSubtitle}>{selectedTicket.ticket_code}</Text>
                </View>
                <TouchableOpacity onPress={closeEdit} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                  <MaterialCommunityIcons name="close" size={22} color={C.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {/* Ticket summary */}
                <View style={[styles.summaryBox, { backgroundColor: C.cardBg2, borderColor: C.cardBorder }]}>
                  <Text style={[styles.summarySubject, { color: C.textPrimary }]} numberOfLines={2}>{selectedTicket.subject}</Text>
                  <Text style={[styles.summaryMeta, { color: C.textSecondary }]}>{selectedTicket.category} · {selectedTicket.employee_name ?? selectedTicket.employee_email}</Text>
                  <Text style={[styles.summaryDescription, { color: C.summaryDescription }]} numberOfLines={4}>{selectedTicket.description}</Text>
                </View>

                <SimplePicker C={C} label="Status" options={STATUS_OPTIONS} selectedValue={editState.status}
                  onSelect={val => setEditState(s => ({ ...s, status: val as ApiTicketRequest['status'] }))} />

                {/* ⚠️ agent list is placeholder */}
                <SimplePicker C={C} label="Assign To" options={agentOptions} selectedValue={editState.assigned_to}
                  onSelect={val => {
                    const agent = PLACEHOLDER_AGENTS.find(a => a.email === val);
                    setEditState(s => ({ ...s, assigned_to: val, assigned_name: agent?.name ?? '' }));
                  }} />

                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Internal Note <Text style={styles.fieldLabelHint}>(UI only)</Text></Text>
                  <TextInput
                    style={[styles.input, styles.textarea, { backgroundColor: C.cardBg2, borderColor: C.cardBorder, color: C.textPrimary }]}
                    placeholder="Add a note…"
                    placeholderTextColor={C.textDim}
                    value={editState.note}
                    onChangeText={val => setEditState(s => ({ ...s, note: val }))}
                    multiline numberOfLines={3} textAlignVertical="top" />
                </View>

                {editError ? <Text style={styles.formError}>{editError}</Text> : null}

                <TouchableOpacity
                  style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                  onPress={handleSave} disabled={saving} activeOpacity={0.85}>
                  {saving ? <ActivityIndicator color="#FFF" /> : <Text style={[styles.saveButtonText, { color: C.saveButtonText }]}>Save Changes</Text>}
                </TouchableOpacity>
                <View style={{ height: 32 }} />
              </ScrollView>
            </View>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  hamburger: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, paddingHorizontal: 14 },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerSub: { fontSize: 12, color: ACCENT, fontWeight: '600', marginTop: 2 },
  headerRight: { width: 38, alignItems: 'flex-end' },
  onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#00C853', borderWidth: 2 },

  // Stats
  statsScroll: { flexGrow: 0, borderBottomWidth: 1 },
  statsContent: { paddingHorizontal: 12, paddingVertical: 12, gap: 10 },
  statCard: {
    width: 90,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
  },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 10, textAlign: 'center', marginTop: 4 },

  // Filter tabs
  tabsScroll: { flexGrow: 0, borderBottomWidth: 1 },
  tabsContent: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  tab: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1,
  },
  tabActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  tabText: { fontSize: 13, fontWeight: '500' },
  tabTextActive: { fontWeight: '600' },

  // List
  list: { flex: 1 },
  listContent: { padding: 16, gap: 12 },

  // Ticket card
  ticketCard: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
  },
  ticketTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  ticketTopLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ticketCode: { fontSize: 12, fontWeight: '700' },
  ticketSubject: { fontSize: 15, fontWeight: '600', marginBottom: 6 },
  ticketMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  ticketMetaText: { fontSize: 12 },
  assignedTo: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  ticketActions: { flexDirection: 'row', gap: 8 },
  actionButtonPrimary: { flex: 1, backgroundColor: ACCENT, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  actionButtonPrimaryText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  actionButtonSecondary: { borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14, alignItems: 'center', borderWidth: 1, borderColor: '#10B981' },
  actionButtonSecondaryText: { color: '#10B981', fontWeight: '600', fontSize: 13 },

  // Badge
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },

  // Empty / loading
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 14 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 30 },

  // Modal — dark sheet
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '92%',
    borderTopWidth: 1,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalSubtitle: { fontSize: 13, color: ACCENT, fontWeight: '600', marginTop: 2 },

  summaryBox: {
    borderRadius: 10, padding: 14, marginBottom: 16,
    borderWidth: 1,
  },
  summarySubject: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  summaryMeta: { fontSize: 12, marginBottom: 8 },
  summaryDescription: { fontSize: 13, lineHeight: 19 },

  // Form
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  fieldLabelHint: { fontSize: 11, fontWeight: '400', color: '#F59E0B', textTransform: 'none' },
  input: {
    borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 15,
  },
  textarea: { height: 90, paddingTop: 11 },
  pickerButton: {
    borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  pickerButtonText: { fontSize: 15 },
  pickerChevron: { fontSize: 11 },
  pickerDropdown: {
    borderWidth: 1, borderRadius: 10,
    marginTop: 4, overflow: 'hidden',
  },
  pickerOption: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  pickerOptionSelected: {},
  pickerOptionText: { fontSize: 15 },
  pickerOptionTextSelected: { fontWeight: '600' },

  formError: { color: '#EF4444', fontSize: 13, marginBottom: 12 },
  saveButton: { backgroundColor: ACCENT, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { fontSize: 16, fontWeight: '700' },
});
