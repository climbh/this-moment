import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TouchableWithoutFeedback,
} from 'react-native';

interface AlertButton {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface AlertOptions {
  title: string;
  message?: string;
  buttons?: AlertButton[];
  duration?: number;
}

interface AlertContextType {
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

export const AlertProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState<string | undefined>('');
  const [buttons, setButtons] = useState<AlertButton[]>([]);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideAlert = useCallback(() => {
    setVisible(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const showAlert = useCallback(
    ({ title, message, buttons, duration = 2000 }: AlertOptions) => {
      // Clear previous timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setTitle(title);
      setMessage(message);

      setButtons(buttons || []);

      setVisible(true);

      if (duration) {
        timeoutRef.current = setTimeout(() => {
          hideAlert();
        }, duration);
      }
    },
    [hideAlert],
  );

  const handleButtonPress = (button: AlertButton) => {
    hideAlert();
    if (button.onPress) {
      button.onPress();
    }
  };

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={hideAlert}
        >
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.modalContainer,
                buttons.length === 0 && styles.modalContainerNoButtons,
              ]}
            >
              <Text style={styles.modalTitle}>{title}</Text>
              {message ? (
                <Text style={styles.modalMessage}>{message}</Text>
              ) : null}
              {buttons.length > 0 && (
                <View style={styles.modalButtons}>
                  {buttons.map((button, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.modalButton,
                        buttons.length > 1 && styles.modalButtonFlex,
                        index > 0 && styles.modalButtonLeftBorder,
                      ]}
                      onPress={() => handleButtonPress(button)}
                    >
                      <Text
                        style={[
                          styles.modalButtonText,
                          button.style === 'cancel' && styles.textCancel,
                          button.style === 'destructive' &&
                            styles.textDestructive,
                          button.style === 'default' && styles.textDefault,
                        ]}
                      >
                        {button.text || '确定'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
    </AlertContext.Provider>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Slightly lighter overlay
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: 270, // iOS-like width
    backgroundColor: '#FDFBF7', // App theme background
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    paddingTop: 20,
    overflow: 'hidden',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
    paddingHorizontal: 16,
  },
  modalMessage: {
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 16,
    lineHeight: 18,
  },
  modalButtons: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(60, 60, 67, 0.29)', // iOS separator color
    width: '100%',
  },
  modalButton: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonFlex: {
    flex: 1,
  },
  modalButtonLeftBorder: {
    borderLeftWidth: 0.5,
    borderLeftColor: 'rgba(60, 60, 67, 0.29)',
  },
  modalButtonText: {
    fontSize: 17,
    textAlign: 'center',
  },
  textDefault: {
    color: '#8FB4A0', // App theme primary color
    fontWeight: '600',
  },
  textCancel: {
    color: '#007AFF', // Standard iOS blue for cancel, or customize
    fontWeight: '400',
  },
  textDestructive: {
    color: '#FF3B30', // Standard iOS red
    fontWeight: '600',
  },
  modalContainerNoButtons: {
    paddingBottom: 20,
  },
});
