import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput, useWindowDimensions, ActivityIndicator, Platform } from 'react-native';
import { ArrowLeft, Search, FileText, Trash2, Folder, FolderPlus, ChevronRight, Calendar, Cloud, HardDrive, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { db } from '../services/firebase';
import { collection, getDocs, doc, deleteDoc, query, onSnapshot } from 'firebase/firestore';

export default function StorageScreen({ theme, isDarkMode, toggleTheme, onNavigate, currentUser }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768; // Detect if we are on a mobile phone

  const [activeTab, setActiveTab] = useState('cloud'); 
  const [sessions, setSessions] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentPath, setCurrentPath] = useState([{ id: 'root', name: 'Home' }]); 
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const currentFolderId = currentPath[currentPath.length - 1].id;

  useEffect(() => {
      if (!currentUser) {
          setIsLoading(false);
          return;
      }
      
      setIsLoading(true);
      const q = query(collection(db, 'sessions'));
      
      // onSnapshot listens for live changes from Firebase!
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
          const loadedSessions = [];
          querySnapshot.forEach((docSnap) => {
              const data = docSnap.data();
              if (data.userId === currentUser.uid) {
                  loadedSessions.push({ id: docSnap.id, ...data });
              }
          });
          setSessions(loadedSessions);
          setIsLoading(false);
      }, (error) => {
          console.error("Error loading storage:", error);
          setIsLoading(false);
      });

      // Cleanup the listener when we leave the screen
      return () => unsubscribe();
  }, [currentUser]);

  const handleCreateFolder = async () => {
      if (!newFolderName.trim()) return;
      const newFolder = {
          id: `folder_${Date.now()}`,
          name: newFolderName.trim(),
          parentId: currentFolderId,
          createdAt: new Date().toISOString()
      };
      const updatedFolders = [...folders, newFolder];
      setFolders(updatedFolders);
      await AsyncStorage.setItem(`@coachos_folders_${activeTab}`, JSON.stringify(updatedFolders));
      setNewFolderName('');
      setIsCreatingFolder(false);
  };

  const handleDeleteFolder = async (folderId) => {
      if (!window.confirm("Delete this folder? Sessions inside will NOT be deleted, they will just return to the Home folder.")) return;
      const updatedFolders = folders.filter(f => f.id !== folderId);
      setFolders(updatedFolders);
      await AsyncStorage.setItem(`@coachos_folders_${activeTab}`, JSON.stringify(updatedFolders));
  };

  const handleDeleteSession = async (sessionId) => {
      if (!window.confirm("Are you sure you want to permanently delete this session?")) return;
      try {
          if (activeTab === 'local') {
              await AsyncStorage.removeItem(`@session_${sessionId}`);
              setSessions(prev => prev.filter(s => s.id !== sessionId));
          } else {
              await deleteDoc(doc(db, 'users', currentUser.uid, 'sessions', sessionId));
              setSessions(prev => prev.filter(s => s.id !== sessionId));
          }
      } catch (error) {
          alert("Failed to delete session.");
      }
  };

  const filteredSessions = sessions.filter(s => {
      const matchesSearch = s.title?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFolder = (s.folderId || 'root') === currentFolderId;
      return matchesSearch && matchesFolder;
  });

  const currentLevelFolders = folders.filter(f => f.parentId === currentFolderId && f.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (!currentUser) {
      return (
          <View style={[styles.container, { backgroundColor: theme.bg }]}>
              <Text style={{ color: theme.text }}>Please log in to view Storage & Files.</Text>
          </View>
      );
  }

  return (
    <View style={[{ flex: 1, backgroundColor: theme.bg, padding: isMobile ? 15 : 30 }]}>
        {/* RESPONSIVE HEADER */}
        <View style={{ flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'stretch' : 'center', marginBottom: 25, gap: 15 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
                <TouchableOpacity onPress={() => onNavigate('home')} style={[styles.backBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}>
                    <ArrowLeft color={theme.text} size={24} />
                </TouchableOpacity>
                <Text style={{ fontSize: isMobile ? 24 : 32, fontWeight: '900', letterSpacing: -1, color: theme.text }}>Storage & Files</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, paddingHorizontal: 15, borderWidth: 1, borderColor: theme.border, height: 45, width: isMobile ? '100%' : 300 }}>
                <Search color={theme.textMuted} size={20} />
                <TextInput 
                    placeholder="Search files..." 
                    placeholderTextColor={theme.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    style={{ flex: 1, color: theme.text, marginLeft: 10, outlineStyle: 'none', fontSize: 16 }}
                />
            </View>
        </View>

        {/* TABS */}
        <View style={{ flexDirection: 'row', backgroundColor: theme.surface, padding: 6, borderRadius: 16, marginBottom: 25, borderWidth: 1, borderColor: theme.border, alignSelf: isMobile ? 'stretch' : 'flex-start', width: isMobile ? '100%' : 350 }}>
            <TouchableOpacity onPress={() => { setActiveTab('cloud'); setCurrentPath([{id:'root', name:'Home'}]); }} style={{ flex: 1, flexDirection: 'row', gap: 8, paddingVertical: 12, borderRadius: 12, backgroundColor: activeTab === 'cloud' ? theme.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <Cloud color={activeTab === 'cloud' ? 'white' : theme.textMuted} size={18} />
                <Text style={{ color: activeTab === 'cloud' ? 'white' : theme.textMuted, fontWeight: 'bold' }}>Cloud Sync</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setActiveTab('local'); setCurrentPath([{id:'root', name:'Home'}]); }} style={{ flex: 1, flexDirection: 'row', gap: 8, paddingVertical: 12, borderRadius: 12, backgroundColor: activeTab === 'local' ? theme.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                <HardDrive color={activeTab === 'local' ? 'white' : theme.textMuted} size={18} />
                <Text style={{ color: activeTab === 'local' ? 'white' : theme.textMuted, fontWeight: 'bold' }}>This Device</Text>
            </TouchableOpacity>
        </View>

        {/* BREADCRUMB NAVIGATION */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
            {currentPath.map((crumb, index) => (
                <View key={crumb.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => setCurrentPath(currentPath.slice(0, index + 1))}>
                        <Text style={{ color: index === currentPath.length - 1 ? theme.primary : theme.textMuted, fontWeight: index === currentPath.length - 1 ? '900' : 'normal', fontSize: 16 }}>
                            {crumb.name}
                        </Text>
                    </TouchableOpacity>
                    {index < currentPath.length - 1 && <ChevronRight color={theme.textMuted} size={16} style={{ marginHorizontal: 8 }} />}
                </View>
            ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
            {isLoading ? (
                <View style={{ padding: 40, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={theme.primary} />
                </View>
            ) : (
                <View>
                    {/* FOLDERS SECTION */}
                    <View style={{ marginBottom: 30 }}>
                        <Text style={{ color: theme.textMuted, fontWeight: 'bold', textTransform: 'uppercase', fontSize: 12, marginBottom: 15, letterSpacing: 1 }}>Folders</Text>
                        
                        {/* FOLDER GRID */}
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}>
                            {/* Create New Folder Button */}
                            {isCreatingFolder ? (
                                <View style={{ width: isMobile ? '47%' : 140, height: 120, backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.primary, padding: 15, justifyContent: 'center', alignItems: 'center' }}>
                                    <TextInput 
                                        autoFocus
                                        value={newFolderName}
                                        onChangeText={setNewFolderName}
                                        onSubmitEditing={handleCreateFolder}
                                        onBlur={() => setIsCreatingFolder(false)}
                                        placeholder="Name..."
                                        placeholderTextColor={theme.textMuted}
                                        style={{ color: theme.text, fontSize: 14, textAlign: 'center', width: '100%', outlineStyle: 'none', borderBottomWidth: 1, borderColor: theme.border, marginBottom: 10, paddingBottom: 5 }}
                                    />
                                    <TouchableOpacity onPress={handleCreateFolder} style={{ backgroundColor: theme.primary, paddingHorizontal: 15, paddingVertical: 6, borderRadius: 8 }}><Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>Create</Text></TouchableOpacity>
                                </View>
                            ) : (
                                <TouchableOpacity onPress={() => setIsCreatingFolder(true)} style={{ width: isMobile ? '47%' : 140, height: 120, backgroundColor: 'transparent', borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: theme.border, justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                                    <FolderPlus color={theme.textMuted} size={32} />
                                    <Text style={{ color: theme.textMuted, fontWeight: 'bold', fontSize: 12 }}>New Folder</Text>
                                </TouchableOpacity>
                            )}

                            {/* Existing Folders */}
                            {currentLevelFolders.map(folder => (
                                <TouchableOpacity 
                                    key={folder.id} 
                                    onPress={() => setCurrentPath([...currentPath, { id: folder.id, name: folder.name }])}
                                    style={{ width: isMobile ? '47%' : 140, height: 120, backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.border, padding: 15, justifyContent: 'space-between', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 }}
                                >
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Folder color={theme.primary} size={32} fill={theme.primary + '20'} />
                                        <TouchableOpacity onPress={() => handleDeleteFolder(folder.id)} style={{ padding: 5, backgroundColor: theme.danger + '15', borderRadius: 8 }}>
                                            <Trash2 color={theme.danger} size={14} />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 14, marginTop: 10 }} numberOfLines={2}>{folder.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* FILES SECTION */}
                    <View>
                        <Text style={{ color: theme.textMuted, fontWeight: 'bold', textTransform: 'uppercase', fontSize: 12, marginBottom: 15, letterSpacing: 1 }}>Session Documents</Text>
                        {filteredSessions.length === 0 ? (
                            <View style={{ padding: 40, alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.border }}>
                                <FileText color={theme.border} size={48} style={{ marginBottom: 15 }} />
                                <Text style={{ color: theme.textMuted, fontWeight: 'bold', fontSize: 16 }}>No sessions found</Text>
                            </View>
                        ) : (
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}>
                               {filteredSessions.map(session => (
                                    <TouchableOpacity 
                                        key={session.id} 
                                        onPress={() => onNavigate('planner', { sessionId: session.id })}
                                        style={{ width: isMobile ? '100%' : '48%', flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.border, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 }}
                                    >
                                        {/* BULLETPROOF ROUNDED THUMBNAIL (Forced Mobile Clipping) */}
                                        <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: '#15803d', borderWidth: 2, borderColor: theme.border, marginRight: 15, flexShrink: 0, elevation: 3, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: {width: 0, height: 2}, justifyContent: 'center', alignItems: 'center' }}>
                                            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 14, overflow: 'hidden' }}>
                                                <View style={{ position: 'absolute', top: 0, bottom: 0, left: '20%', width: '20%', backgroundColor: 'rgba(255,255,255,0.06)' }} />
                                                <View style={{ position: 'absolute', top: 0, bottom: 0, left: '60%', width: '20%', backgroundColor: 'rgba(255,255,255,0.06)' }} />
                                                <View style={{ width: '100%', height: 1.5, top: '50%', marginTop: -0.75, backgroundColor: 'rgba(255,255,255,0.8)', position: 'absolute' }} />
                                                <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', position: 'absolute', top: '50%', left: '50%', marginTop: -8, marginLeft: -8 }} />
                                                <View style={{ position: 'absolute', top: -2, left: '25%', width: '50%', height: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', borderRadius: 2 }} />
                                                <View style={{ position: 'absolute', bottom: -2, left: '25%', width: '50%', height: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', borderRadius: 2 }} />
                                            </View>
                                        </View>

                                        {/* TEXT CONTENT */}
                                        <View style={{ flex: 1, marginRight: 10, overflow: 'hidden', justifyContent: 'center' }}>
                                            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 6, letterSpacing: -0.3 }} numberOfLines={1}>{session.title || 'Untitled Session'}</Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Calendar color={theme.textMuted} size={14} style={{ marginRight: 6 }} />
                                                <Text style={{ color: theme.textMuted, fontSize: 13, fontWeight: '600' }}>{new Date(session.lastModified).toLocaleDateString('en-GB')}</Text>
                                            </View>
                                        </View>

                                        {/* ACTION BUTTONS (FlexShrink stops text crushing buttons) */}
                                        <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 0 }}>
                                            <TouchableOpacity 
                                                onPress={(e) => { 
                                                    e.stopPropagation();
                                                    alert("Share to Team Space!"); 
                                                }} 
                                                style={{ padding: 10, backgroundColor: '#22c55e15', borderRadius: 12, marginRight: 10 }}
                                            >
                                                <Users color="#22c55e" size={20} />
                                            </TouchableOpacity>

                                            <TouchableOpacity 
                                                onPress={(e) => { 
                                                    e.stopPropagation();
                                                    handleDeleteSession(session.id); 
                                                }} 
                                                style={{ padding: 10, backgroundColor: theme.danger + '15', borderRadius: 12 }}
                                            >
                                                <Trash2 color={theme.danger} size={20} />
                                            </TouchableOpacity>
                                        </View>
                                    </TouchableOpacity>
                                ))}