import { useState, useCallback } from 'react';
/**
 * Custom hook for managing accordion state
 * @param options Configuration options for the accordion
 * @returns Accordion state and control methods
 */
export const useAccordion = ({ allowMultiple = true, defaultExpanded = [], onChange } = {}) => {
    const [expandedItems, setExpandedItems] = useState(new Set(defaultExpanded));
    // Check if an item is expanded
    const isExpanded = useCallback((index) => expandedItems.has(index), [expandedItems]);
    // Toggle an item's expanded state
    const toggle = useCallback((index) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            }
            else {
                if (!allowMultiple) {
                    newSet.clear();
                }
                newSet.add(index);
            }
            const expandedArray = Array.from(newSet);
            onChange?.(expandedArray);
            return newSet;
        });
    }, [allowMultiple, onChange]);
    // Expand a specific item
    const expand = useCallback((index) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (!newSet.has(index)) {
                if (!allowMultiple) {
                    newSet.clear();
                }
                newSet.add(index);
                const expandedArray = Array.from(newSet);
                onChange?.(expandedArray);
            }
            return newSet;
        });
    }, [allowMultiple, onChange]);
    // Collapse a specific item
    const collapse = useCallback((index) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
                const expandedArray = Array.from(newSet);
                onChange?.(expandedArray);
            }
            return newSet;
        });
    }, [onChange]);
    // Expand all items
    const expandAll = useCallback(() => {
        // This would need to know the total number of items
        // In practice, you'd pass this as a parameter
        console.warn('expandAll requires knowing the total number of items');
    }, []);
    // Collapse all items
    const collapseAll = useCallback(() => {
        setExpandedItems(new Set());
        onChange?.([]);
    }, [onChange]);
    // Set expanded items directly
    const setExpanded = useCallback((indices) => {
        const newSet = new Set(indices);
        setExpandedItems(newSet);
        onChange?.(indices);
    }, [onChange]);
    return {
        expandedItems,
        isExpanded,
        toggle,
        expand,
        collapse,
        expandAll,
        collapseAll,
        setExpanded
    };
};
export const useCollapsible = ({ defaultExpanded = false, onChange } = {}) => {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const toggle = useCallback(() => {
        setIsExpanded(prev => {
            const newState = !prev;
            onChange?.(newState);
            return newState;
        });
    }, [onChange]);
    const expand = useCallback(() => {
        if (!isExpanded) {
            setIsExpanded(true);
            onChange?.(true);
        }
    }, [isExpanded, onChange]);
    const collapse = useCallback(() => {
        if (isExpanded) {
            setIsExpanded(false);
            onChange?.(false);
        }
    }, [isExpanded, onChange]);
    return {
        isExpanded,
        toggle,
        expand,
        collapse
    };
};
export const useAccordionKeyboard = ({ itemCount, onSelect, orientation = 'vertical' }) => {
    const [focusedIndex, setFocusedIndex] = useState(null);
    const handleKeyDown = useCallback((event) => {
        if (focusedIndex === null)
            return;
        const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
        const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
        switch (event.key) {
            case prevKey:
                event.preventDefault();
                setFocusedIndex(prev => {
                    const newIndex = prev === null ? 0 : Math.max(0, prev - 1);
                    return newIndex;
                });
                break;
            case nextKey:
                event.preventDefault();
                setFocusedIndex(prev => {
                    const newIndex = prev === null ? 0 : Math.min(itemCount - 1, prev + 1);
                    return newIndex;
                });
                break;
            case 'Home':
                event.preventDefault();
                setFocusedIndex(0);
                break;
            case 'End':
                event.preventDefault();
                setFocusedIndex(itemCount - 1);
                break;
            case 'Enter':
            case ' ':
                event.preventDefault();
                if (focusedIndex !== null) {
                    onSelect(focusedIndex);
                }
                break;
        }
    }, [focusedIndex, itemCount, onSelect, orientation]);
    return {
        focusedIndex,
        setFocusedIndex,
        handleKeyDown
    };
};
// Hook for accordion animations with height measurement
export const useAccordionAnimation = (isExpanded) => {
    const [height, setHeight] = useState('auto');
    const contentRef = useCallback((node) => {
        if (node) {
            const resizeObserver = new ResizeObserver(entries => {
                for (const entry of entries) {
                    setHeight(entry.contentRect.height);
                }
            });
            resizeObserver.observe(node);
            return () => {
                resizeObserver.disconnect();
            };
        }
    }, []);
    return {
        height: isExpanded ? height : 0,
        contentRef
    };
};
