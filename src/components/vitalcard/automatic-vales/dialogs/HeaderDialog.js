import React, { useState } from 'react';
import Grid from '@material-ui/core/Grid';
import { Button, DialogTitle, TextField } from '@material-ui/core';
import { useTranslate } from 'react-admin';
import { makeStyles } from '@material-ui/core/styles';
import AddCircleIcon from '@material-ui/icons/AddCircle';
import AddDifference from './AddDifference';
import { PagesStates } from '../states';

const useStyles = makeStyles((theme) => ({
    button: {
        margin: theme.spacing(1),
    },
}));
const HeaderDialog = (props) => {
    const { empleado } = props;
    const { totales } = props;
    const classes = useStyles();
    const translate = useTranslate();
    const [dialogCreateState, setDialogCreateState] = useState(PagesStates.hide);

    const openAddDialog = () => {
        setDialogCreateState(PagesStates.show);
    };

    /**
     * @define Metodo que recibe props de accionde boton para refrescar modal
     * */
    const changePageStateLocal = (pageSate) => {
        const refresh = { pageSate };
        const statePage = { pageSate };
        props.changePageState(pageSate);
        setDialogCreateState(statePage);
    };

    return (
        <>
            <AddDifference employee={empleado}
                pharmacy={props.pharmacy}
                diffId={props.diffId}
                isButtonAdd ={true}
                changePageState={changePageStateLocal}
                dialogCreateState={dialogCreateState}
                corte={props.corte}
                mescorte={props.mescorte}
                aniocorte={props.aniocorte}/>

            <Grid container={true}>
                <Grid item={true} sm={4}>
                    {empleado?.descripcion}
                </Grid>
                <Grid item={true} sm={3} style={{ paddingRight: '15px' }}>
                    <Grid container={true} spacing={2}>
                        <Grid item={true} sm={6}>
                            <TextField label={translate('automaticVales.selectionView.registered')} variant={'outlined'} value={
                                totales?.totalRegistrado ? parseFloat(totales.totalRegistrado).toFixed(2) : 0
                            }
                            InputLabelProps={{
                                shrink: true,
                            }}
                            />
                        </Grid>
                        <Grid item={true} sm={6}>
                            <TextField label={translate('automaticVales.selectionView.remited')} variant={'outlined'} value={
                                totales?.totalRemitido ? parseFloat(totales.totalRemitido).toFixed(2) : 0
                            }
                            InputLabelProps={{
                                shrink: true,
                            }}/>
                        </Grid>
                    </Grid>
                </Grid>
                <Grid item={true} sm={3}>
                    <Grid container={true} spacing={2}>
                        <Grid item={true} sm={6}>
                            <TextField label= {translate('automaticVales.selectionView.sobrante')} variant={'outlined'} value={
                                totales?.totalSobrante ? parseFloat(totales.totalSobrante).toFixed(2) : 0
                            }
                            InputLabelProps={{
                                shrink: true,
                            }}/>
                        </Grid>
                        <Grid item={true} sm={6}>
                            <TextField label= {translate('automaticVales.selectionView.pending')} variant={'outlined'} value={
                                totales?.totalFaltante ? parseFloat(totales.totalFaltante).toFixed(2) : 0
                            } InputLabelProps={{
                                shrink: true,
                            }} />
                        </Grid>
                    </Grid>
                </Grid>
                <Grid item={true} sm={2}>
                    <Button
                        fullWidth
                        variant="contained"
                        color="primary"
                        onClick={openAddDialog}
                        className={classes.button}
                        startIcon={<AddCircleIcon/>}
                    >
                        {translate('automaticVales.dialogs.add')}
                    </Button>
                </Grid>
            </Grid>
        </>
    );
};
export default HeaderDialog;
