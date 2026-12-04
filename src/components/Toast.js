import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cores, raio } from '../theme';

const ToastContext = createContext({ mostrar: () => {} });

// Mensagem de confirmacao temporaria (salvo, enviado, excluido...).
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const opacidade = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);
  const insets = useSafeAreaInsets();

  const mostrar = useCallback((texto, tipo = 'sucesso') => {
    setMsg({ texto, tipo });
    clearTimeout(timer.current);
    Animated.timing(opacidade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    timer.current = setTimeout(() => {
      Animated.timing(opacidade, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setMsg(null));
    }, 3200);
  }, [opacidade]);

  return (
    <ToastContext.Provider value={{ mostrar }}>
      {children}
      {msg ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.wrap, { opacity: opacidade, bottom: insets.bottom + 72 }]}
          accessibilityLiveRegion="polite"
        >
          <View style={[styles.toast, msg.tipo === 'erro' && { backgroundColor: cores.erro }]}>
            <Ionicons name={msg.tipo === 'erro' ? 'alert-circle' : 'checkmark-circle'} size={20} color="#FFF" />
            <Text style={styles.texto} accessibilityRole="alert">{msg.texto}</Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1E4620', paddingHorizontal: 16, paddingVertical: 12, borderRadius: raio.md, maxWidth: 560 },
  texto: { color: '#FFF', fontSize: 14, fontWeight: '600', flexShrink: 1 },
});
