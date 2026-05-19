import moment from 'moment';

/**
 *
 * @param daysBefore Dias que se deben restar de la fecha actual
 * @returns {string} Fecha en formato DD-MM-YYYY
 * @description Funcion creada para retornar una fecha
 */
function getDate(daysBefore = 0) {
    return moment().subtract(daysBefore, 'day').format('YYYY-MM-DD');
}

/**
 *
 * @param start Date
 * @param end Date
 * @param startMustBeLessThanEnd Bandera que define si la fecha de start debe ser menor a end, valor por defecto en true, << when = true then >> || << {start < end } => ok;  {start <= end } => false; {start > end } => false >>
 * @param todayMustBeLessThanToday Bandera que define si la end de start debe ser menor a hoy, valor por defecto en true
 * @returns {boolean} fecha valida
 */
function validateDateRange(start, end, startMustBeLessThanEnd = true, todayMustBeLessThanToday = true) {
    const toDay = moment();
    if (todayMustBeLessThanToday) {
        if (moment(end).isAfter(toDay)) {
            return false;
        }
    }
    if (startMustBeLessThanEnd) {
        return moment(start).isBefore(end);
    }
    return moment(start).isSameOrBefore(end);
}

export default {
    getDate,
    validateDateRange,
};
