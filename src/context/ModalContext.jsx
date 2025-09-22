// src/context/ModalContext.jsx
import React, { createContext, useState, useContext } from 'react';
import NotificationModal from '../components/NotificationModal';

const ModalContext = createContext();

export const useModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }) => {
    const [modalState, setModalState] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'info', // 'info', 'success', 'error', 'confirm'
        onConfirm: () => {},
    });

    const showModal = ({ title, message, type = 'info', onConfirm = () => {} }) => {
        setModalState({ isOpen: true, title, message, type, onConfirm });
    };

    const hideModal = () => {
        setModalState({ ...modalState, isOpen: false });
    };

    const handleConfirm = () => {
        modalState.onConfirm();
        hideModal();
    };

    return (
        <ModalContext.Provider value={{ showModal }}>
            {children}
            <NotificationModal
                {...modalState}
                onClose={hideModal}
                onConfirm={handleConfirm}
            />
        </ModalContext.Provider>
    );
};