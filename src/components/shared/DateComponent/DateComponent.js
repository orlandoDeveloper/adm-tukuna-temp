import React, { useEffect, useState } from 'react';
import { FormControl, TextField } from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import PropTypes from 'prop-types';
import moment from 'moment';
import GetDate from '../../../tools/getDate';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
    },
}));

/**
 * @param props.label Nombre a mostrar en la UI
 * @param props.isRequired Si el campo es requerido
 * @param props.onDateChance Callback con estructura tipo ojeto {name: <propertyName> date: <valor>>,
 * @param props.propertyName Identificador del componente
 * @returns {JSX.Element}
 * @constructor
 */
const DateComponent = (props) => {
    const { label } = props;
    const { isRequired } = props;
    const { onDateChance } = props;
    const { propertyName } = props;
    const { variant } = props;
    const { defaultValue } = props;
    const { daysLess } = props;
    const { fullWidth } = props;
    const { disabled } = props;
    const { minDate, maxDate } = props;
    const { valueClean } = props;

    const classes = useStyles();
    const [valueEntered, setValueEntered] = useState(moment().format('YYYY-MM-DD'));
    const [state, setState] = useState({
        date: null,
        name: propertyName,
        dateError: null,
    });

    useEffect(() => {
        onDateChance(state);
    }, [state]);

    useEffect(() => {
        if (defaultValue) {
            const materialDateInput = GetDate.getDate(daysLess);
            handleChange(materialDateInput);
        }
    }, []);

    const handleChange = (event) => {
        setValueEntered(event);
        if (event === '') {
            setState({
                name: propertyName,
                date: null,
                dateError: { helperText: 'Fecha Invalida', error: true },
            });
        }
        setState({
            name: propertyName,
            date: event,
        });
    };

    if (defaultValue) {
        return (
            <FormControl fullWidth={fullWidth}>
                <TextField
                    style={{ textAlign: 'right', fontWeight: 'fontWeightBold' }}
                    label={label}
                    variant={variant}
                    disabled={disabled}
                    required={isRequired}
                    value={valueEntered}
                    defaultValue={moment().format('YYYY-MM-DD')}
                    placeholder="dd/mm/aaaa"
                    onChange={(event) => {
                        if (moment(event.target.value).isValid()) {
                            handleChange(event.target.value);
                        } else {
                            setState({
                                dateError: { helperText: 'Fecha Invalida', error: true },
                            });
                        }
                    }}
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                        min: minDate,
                    }}
                    {...{ ...(state.dateError ? state.dateError : {}) }}
                    InputProps={{ inputProps: { min: minDate, max: moment().format('YYYY-MM-DD') } }}
                />
            </FormControl>
        );
    }

    return (
        <FormControl fullWidth>
            <TextField
                label={label}
                value={valueEntered}
                variant={variant}
                required={isRequired}
                onChange={(event) => handleChange(event.target.value)}
                type="date"
                format={'YYYY-MM-DD'}
                InputLabelProps={{ shrink: true }}
                inputProps={{
                    min: minDate,
                }}
                InputProps={{ inputProps: { min: minDate, max: moment().format('YYYY-MM-DD') } }}
            />
        </FormControl>
    );
};

DateComponent.propTypes = {
    label: PropTypes.string.isRequired,
    isRequired: PropTypes.bool.isRequired,
    onDateChance: PropTypes.func.isRequired,
    propertyName: PropTypes.string.isRequired,
    variant: PropTypes.string,
    defaultValue: PropTypes.bool,
    disabled: PropTypes.bool,
    fullWidth: PropTypes.bool,
    daysLess: PropTypes.number,
};

DateComponent.defaultProps = {
    disabled: true,
    fullWidth: true,
    daysLess: 0,
};
export default DateComponent;
