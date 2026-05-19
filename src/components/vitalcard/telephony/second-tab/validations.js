import {
    maxValue, minValue, number, required,
} from 'react-admin';

export const validateNumber = [required(), number(), minValue(0)];
export const validatePercent = [required(), number(), minValue(0), maxValue(100)];
