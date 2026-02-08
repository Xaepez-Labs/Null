'use client';

import React, { useState, useEffect } from 'react';
import { getNotificationsAction, markNotificationReadAction } from '../app/actions/notificationActions';
import { Notification } from '@prisma/client';
import { useWallet } from '@/lib/context/WalletContext';

export default function NotificationBell() {
    const { address, connect } = useWallet();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!address) return;
        getNotificationsAction(address).then(res => {
            if (res.success && res.data) setNotifications(res.data);
        });
    }, [address]);

    if (!address) {
        return (
            <button onClick={connect} className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700">
                Connect Wallet
            </button>
        );
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    const handleMarkRead = async (id: string) => {
        await markNotificationReadAction(id);
        setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    };

    return (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg overflow-hidden z-50 ring-1 ring-black ring-opacity-5">
                    <div className="py-2">
                        {notifications.length === 0 ? (
                            <p className="px-4 py-2 text-sm text-gray-500">No notifications.</p>
                        ) : (
                            notifications.map(n => (
                                <div key={n.id} className={`px-4 py-3 border-b hover:bg-gray-50 ${n.read ? 'opacity-50' : ''}`}>
                                    <p className="text-sm text-gray-800">{n.message}</p>
                                    <div className="mt-2 flex justify-between items-center">
                                        <span className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                                        {!n.read && (
                                            <button 
                                                onClick={() => handleMarkRead(n.id)}
                                                className="text-xs text-indigo-600 hover:text-indigo-800"
                                            >
                                                Mark Read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
