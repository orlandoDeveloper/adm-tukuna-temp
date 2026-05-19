import React, { useEffect, useState } from 'react';
import {
    FormControl, InputLabel, Select,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '5px',
    },
    formControl: {
        minWidth: 120,
        padding: 'px',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
}));

/**
 * @param props.displayName Etiqueta de visualizacion
 * @param props.propertyName Nombre del elemento a crear
 * @param props.values Elementos => debe ser una lista MenuItem de Material UI
 * @param props.isDisable Si el camppo de seleecion esta habilitado
 * @param props.isRequired Si el campo de seleccion es requerido
 * @param props.callback Devuelve el nombre de la propiedad y elemento en que cambio como objeto {}
 * @returns {JSX.Element}
 * @constructor
 */
export default function SelectOptionComponent(props) {
    // properties
    const { displayName } = props;
    const { propertyName } = props;
    const { values } = props;
    const { isDisable } = props;
    const { isRequired } = props;
    const { callback } = props;
    const [localState, setLocalState] = useState({ elementName: propertyName, values: [] });
    // initialise properties
    const classes = useStyles();
    // states
    const [isLoad, setIsLoad] = useState(false);
    const [state, setState] = useState({
        id: 0,
        name: propertyName,
    });

    if (!values) {
        return <>sin valores</>;
    }
    useEffect(() => {
        if (props.values) {
            if (localState.values) {
                setLocalState((prevState) => ({ ...prevState, values }));
                setIsLoad(true);
            }
        }
        callback(state);
        return () => {
            setLocalState({ elementName: propertyName, values: [] });
        };
    }, [values, state]);

    // handle events
    const handleChange = (event) => {
        setState({
            name: propertyName,
            id: event.target.value,
        });
    };

    if (isLoad) {
        return (
            <FormControl className={classes.formControl} fullWidth={true}>
                <InputLabel shrink id={`${displayName}selector`}>{displayName}</InputLabel>
                <Select
                    labelId={`${displayName}selector`}
                    accessKey={displayName}
                    id={`${displayName}selector`}
                    required={isRequired}
                    className={classes.selectEmpty}
                    variant="outlined"
                    disabled={isDisable}
                    value={state[propertyName]}
                    onChange={handleChange}
                >
                    {localState.values}
                </Select>
            </FormControl>
        );
    }
    return <div>asd</div>;
}
