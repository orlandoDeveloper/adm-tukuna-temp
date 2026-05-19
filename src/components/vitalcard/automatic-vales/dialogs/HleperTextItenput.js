import React, { useState } from 'react';
import TextField from '@material-ui/core/TextField';
import { FormControl } from '@material-ui/core';
import PropTypes from 'prop-types';

const HelperTextField = (props) => {
    const [valueEntered, setValueEntered] = useState(null);
    const { callback } = props;
    const { variant } = props;
    const { propertyName } = props;
    const { isRequired } = props;
    const { label } = props;
    const { multiline } = props;
    const { typeT } = props;
    const { value } = props;
    const { onKeyPress } = props;
    const { fullWidth } = props;
    const eventListener = (event) => {
        const { value } = event.target;
        setValueEntered(value);
        callback({
            name: propertyName,
            id: value,
            keyPrese: false,
        });
    };

    const keyPrese = (event) => {
        const { value } = event.target;
        setValueEntered(value);
        if (event.key === 'Enter') {
            callback({
                name: propertyName,
                id: value,
                keyPrese: true,
            });
        }
    };
    return (
        <TextField
            multiline={multiline}
            fullWidth={fullWidth}
            InputProps={{ inputProps: { min: '1', step: '1' } }}
            label={label}
            onKeyPress={(event) => keyPrese(event)}
            value={value}
            variant={'outlined'}
            onInput={(e) => {
                // eslint-disable-next-line radix
                e.target.value = Math.max(0, parseInt(e.target.value)).toString().slice(0, 3);
            }}
            onChange={(event) => eventListener(event)}
            type={typeT}
            InputLabelProps={{ shrink: true }}
        />
    );
};

HelperTextField.propTypes = {
    label: PropTypes.string.isRequired,
    isRequired: PropTypes.bool.isRequired,
    propertyName: PropTypes.string.isRequired,
    variant: PropTypes.string,
    typeT: PropTypes.string,
    callback: PropTypes.func,
    value: PropTypes.number,
    fullWidth: PropTypes.bool,
    multiline: PropTypes.bool,
    onKeyPress: PropTypes.func,
};
HelperTextField.defaultProps = {
    fullWidth: false,
    multiline: false,
};

export default HelperTextField;
