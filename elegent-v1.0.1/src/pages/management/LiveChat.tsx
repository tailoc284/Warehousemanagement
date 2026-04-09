import IconifyIcon from 'components/base/IconifyIcon';
import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Paper, TextField, IconButton, List, ListItem, ListItemButton, ListItemText, Divider, Avatar, Badge, CircularProgress, Dialog, DialogContent } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import * as signalR from '@microsoft/signalr';
import axios from 'axios';
import { API_BASE_URL } from '../../services/api';

interface ChatMessage {
  id?: number;
  sender: string;
  message: string;
  timestamp: string;
}

interface ChatSession {
  id: number;
  clientId: string;
  customerName: string;
  isActive: boolean;
  createdAt: string;
  hasUnread?: boolean;
}

const LiveChat = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/Chat/sessions`);
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions', error);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    if (selectedSession) {
      axios.get(`${API_BASE_URL}/Chat/messages/${selectedSession.clientId}`)
        .then(res => {
          setMessages(res.data);
          // mark as read
          setSessions(prev => prev.map(s => s.clientId === selectedSession.clientId ? { ...s, hasUnread: false } : s));
        })
        .catch(err => console.error('Error fetching messages', err));
    }
  }, [selectedSession]);

  useEffect(() => {
    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL.replace('/api', '')}/chatHub`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);
  }, []);

  useEffect(() => {
    if (connection) {
      connection.start()
        .then(() => {
          console.log('Connected to Chat Hub');
          connection.invoke('JoinAdminGroup');

          connection.on('ReceiveMessageFromCustomer', (clientId: string, customerName: string, message: string, timestamp: string) => {
            setSessions(prev => {
              const exists = prev.find(s => s.clientId === clientId);
              if (!exists) {
                return [{ id: 0, clientId, customerName, isActive: true, createdAt: timestamp, hasUnread: true }, ...prev];
              }
              return prev.map(s => s.clientId === clientId ? { ...s, hasUnread: s.clientId !== selectedSession?.clientId } : s);
            });

            if (selectedSession?.clientId === clientId) {
              setMessages(prev => [...prev, { sender: 'Customer', message, timestamp }]);
            }
          });

          connection.on('ReceiveMessageFromAdmin', (clientId: string, message: string, timestamp: string) => {
            if (selectedSession?.clientId === clientId) {
              setMessages(prev => [...prev, { sender: 'Admin', message, timestamp }]);
            }
          });
        })
        .catch(e => console.log('Connection failed: ', e));
    }
  }, [connection, selectedSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (inputMessage.trim() && connection && selectedSession) {
      try {
        await connection.invoke('SendMessageToCustomer', selectedSession.clientId, inputMessage);
        setInputMessage('');
      } catch (error) {
        console.error('Error sending message', error);
      }
    }
  };

  const handleImageUpload = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file || !connection || !selectedSession) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    setUploading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/FileUpload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.url) {
         await connection.invoke('SendMessageToCustomer', selectedSession.clientId, `[IMAGE] ${res.data.url}`);
      }
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  return (
    <Box sx={{ display: 'flex', height: 'calc(100vh - 100px)', p: 2, gap: 2 }}>
      {/* Sidebar - Chat Sessions */}
      <Paper 
        elevation={4} 
        sx={{ 
          width: 320, 
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden', 
          borderRadius: 4,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', background: 'linear-gradient(135deg, rgba(0, 230, 118, 0.1) 0%, rgba(0, 0, 0, 0) 100%)' }}>
          <Typography variant="h5" fontWeight={700}>Messages</Typography>
        </Box>
        <List sx={{ flexGrow: 1, overflowY: 'auto', p: 0 }}>
          {sessions.map((session) => (
            <Box key={session.clientId}>
              <ListItem 
                disablePadding
                sx={{
                  borderLeft: selectedSession?.clientId === session.clientId ? '4px solid #00e676' : '4px solid transparent',
                  bgcolor: selectedSession?.clientId === session.clientId ? 'rgba(0, 230, 118, 0.05)' : 'transparent',
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.03)'
                  }
                }}
              >
                <ListItemButton 
                  onClick={() => setSelectedSession(session)}
                  sx={{ py: 2 }}
                >
                  <Badge color="error" variant="dot" invisible={!session.hasUnread} sx={{ '& .MuiBadge-badge': { right: 5, top: 5 } }}>
                    <Avatar sx={{ mr: 2, bgcolor: 'primary.dark', color: 'primary.contrastText', fontWeight: 'bold' }}>
                      {session.customerName.charAt(0).toUpperCase()}
                    </Avatar>
                  </Badge>
                  <ListItemText 
                    primary={session.customerName} 
                    secondary={new Date(session.createdAt).toLocaleDateString('en-US')}
                    primaryTypographyProps={{ fontWeight: session.hasUnread ? 700 : 500, fontSize: '1rem' }}
                    secondaryTypographyProps={{ fontSize: '0.75rem', mt: 0.5 }}
                  />
                </ListItemButton>
              </ListItem>
              <Divider />
            </Box>
          ))}
          {sessions.length === 0 && (
            <Box sx={{ p: 4, textAlign: 'center', opacity: 0.5 }}>
              <Typography>No active sessions</Typography>
            </Box>
          )}
        </List>
      </Paper>

      {/* Main Chat Area */}
      <Paper 
        elevation={4}
        sx={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          borderRadius: 4, 
          overflow: 'hidden',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          position: 'relative'
        }}
      >
        {selectedSession ? (
          <>
            <Box sx={{ 
              p: 2, px: 3, 
              borderBottom: '1px solid', 
              borderColor: 'divider', 
              display: 'flex', 
              alignItems: 'center',
              backdropFilter: 'blur(10px)',
              bgcolor: 'rgba(255, 255, 255, 0.02)',
              zIndex: 10
            }}>
              <Avatar sx={{ mr: 2, bgcolor: 'primary.dark', width: 48, height: 48, fontWeight: 'bold', fontSize: '1.2rem' }}>
                {selectedSession.customerName.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={600}>{selectedSession.customerName}</Typography>
                <Typography variant="caption" color="primary.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} /> Online
                </Typography>
              </Box>
            </Box>

            <Box sx={{ 
              flexGrow: 1, 
              p: 3, 
              overflowY: 'auto', 
              bgcolor: 'background.default',
              backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}>
              {messages.map((msg, index) => {
                const isAdmin = msg.sender === 'Admin';
                return (
                  <Box 
                    key={index} 
                    sx={{ 
                      display: 'flex', 
                      justifyContent: isAdmin ? 'flex-end' : 'flex-start',
                      mb: 2 
                    }}
                  >
                    <Box 
                      sx={{ 
                        maxWidth: '70%', 
                        p: 2, px: 2.5,
                        borderRadius: isAdmin ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                        background: isAdmin 
                          ? 'linear-gradient(135deg, #00e676 0%, #00b35c 100%)' 
                          : 'background.paper',
                        color: isAdmin ? '#000' : 'text.primary',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                        border: isAdmin ? 'none' : '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Typography variant="body1" sx={{ fontWeight: 500, lineHeight: 1.5, wordBreak: 'break-word' }}>
                        {msg.message.startsWith('[IMAGE] ') ? (
                          <img 
                            src={`${API_BASE_URL.replace('/api', '')}${msg.message.substring(8)}`} 
                            alt="attachment" 
                            onClick={() => setPreviewImage(`${API_BASE_URL.replace('/api', '')}${msg.message.substring(8)}`)}
                            style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, marginTop: 8, cursor: 'pointer' }} 
                          />
                        ) : (
                          msg.message
                        )}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          display: 'block', 
                          textAlign: isAdmin ? 'right' : 'left', 
                          mt: 1, 
                          opacity: isAdmin ? 0.7 : 0.5,
                          fontSize: '0.7rem',
                          fontWeight: 600
                        }}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
              <div ref={messagesEndRef} />
            </Box>

            <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                bgcolor: 'background.default', 
                borderRadius: 3, 
                p: 1, px: 2,
                border: '1px solid',
                borderColor: 'divider'
              }}>
                <IconButton component="label" sx={{ mr: 1, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                  {uploading ? <CircularProgress size={20} /> : <AttachFileIcon fontSize="small" />}
                  <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                </IconButton>
                <TextField
                  fullWidth
                  placeholder="Type a message..."
                  variant="standard"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  InputProps={{
                    disableUnderline: true,
                    sx: { fontSize: '0.95rem' }
                  }}
                />
                <IconButton 
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim()}
                  sx={{ 
                    bgcolor: inputMessage.trim() ? 'primary.main' : 'transparent',
                    color: inputMessage.trim() ? '#000' : 'text.disabled',
                    '&:hover': {
                      bgcolor: 'primary.dark',
                    },
                    transition: 'all 0.2s',
                    p: 1.5
                  }}
                >
                  <SendIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          </>
        ) : (
          <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', bgcolor: 'background.default' }}>
            <Box sx={{ width: 100, height: 100, borderRadius: '50%', bgcolor: 'background.paper', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
              <Typography variant="h2" sx={{ opacity: 0.5 }}>💬</Typography>
            </Box>
            <Typography variant="h6" fontWeight={600}>Live Chat System</Typography>
            <Typography variant="body2" sx={{ mt: 1, opacity: 0.7 }}>Select a conversation on the left to start customer support</Typography>
          </Box>
        )}
      </Paper>
      {/* Image Preview Dialog */}
      <Dialog open={!!previewImage} onClose={() => setPreviewImage(null)} maxWidth="lg">
        <DialogContent sx={{ p: 1, bgcolor: '#000', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
          <IconButton 
            onClick={() => setPreviewImage(null)}
            sx={{ position: 'absolute', top: 8, right: 8, color: 'white', bgcolor: 'rgba(0,0,0,0.5)', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}
          >
            <Typography variant="h6" sx={{ lineHeight: 1, px: 0.5 }}>✕</Typography>
          </IconButton>
          {previewImage && <img src={previewImage} alt="Preview" style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain' }} />}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default LiveChat;
