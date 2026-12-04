import React from 'react';
import { KeyboardAvoidingView, ScrollView, View, Platform } from 'react-native';
import { LARGURA_MAXIMA } from '../theme';

// Container de formulario: o conteudo rola e acompanha o teclado,
// evitando campos escondidos atras dele (Android e iOS). Em telas grandes
// (tablet/web) o conteudo fica centralizado com largura maxima.
// "offset" = altura do header da tela (use useHeaderHeight() quando houver header).
export default function TelaComTeclado({
  children,
  offset = 0,
  contentContainerStyle,
  ...rest
}) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? offset : 0}
    >
      <ScrollView
        contentContainerStyle={[{ flexGrow: 1, paddingBottom: 48 }, contentContainerStyle]}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        showsVerticalScrollIndicator={false}
        {...rest}
      >
        <View style={{ width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center' }}>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
