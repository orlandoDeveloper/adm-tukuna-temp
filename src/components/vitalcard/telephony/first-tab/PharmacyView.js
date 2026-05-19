import React, { useState } from 'react';
import Grid from '@material-ui/core/Grid';
import PharmaciesViewList from './PharmacysViewList';
import SelectionArea from './SelectionArea';

const PharmacyView = () => {
    const [businessId, setBusinessId] = useState(null);
    const [pharmacies, setPharmacies] = useState([]);
    const [canBeDownloadPharmacies, setCanBeDownloadPharmacies] = useState(false);
    const [canSelectPharmacies, setCanSelectPharmacies] = useState(false);
    const selectedBusinessId = [];

    const [branchId, setBranchId] = useState(null);

    const onSelectBusiness = (callback) => {
        if (callback.name === 'empresas') {
            setBusinessId(callback.id);
        }
    };
    const onSelectBranch = (callback) => {
        if (callback.name === 'sucursal') {
            setBranchId(callback.id);
            if (callback.id === -1) {
                setCanSelectPharmacies(true);
            } else {
                setCanSelectPharmacies(false);
            }
        }
    };

    const onCanBeDowloadPharmacies = (calback) => {
        setCanBeDownloadPharmacies(calback);
    };

    const onSelectPharmacies = (callback) => {
        const elementPosition = selectedBusinessId.indexOf(callback);
        if (elementPosition !== -1) {
            selectedBusinessId.splice(0, elementPosition);
        } else {
            selectedBusinessId.push(elementPosition);
        }
    };
    const onSelectePharmacies = (callback) => {
        setPharmacies(callback);
    };

    const onClickSearch = (callback) => {
        console.log(callback);
    };
    return (
        <Grid container={true} spacing={3}>
            <Grid item={true} md={5} sm={12}>
                <SelectionArea
                    allowDownloadPharmacies={onCanBeDowloadPharmacies}
                    onSelectBusiness={onSelectBusiness}
                    onSelectBranch={onSelectBranch}
                    selectedPharmacies={pharmacies}
                    onClickSearch={onClickSearch}/>
            </Grid>
            <Grid item={true} md={7} sm={12}>
                {businessId
                    ? <PharmaciesViewList onSelectPharmacies={onSelectPharmacies}
                        canBeDowloadPharmacies={canBeDownloadPharmacies}
                        onSelectePharmacies ={onSelectePharmacies}
                        businessId={businessId.empresa}
                        canSelectPharmacies={canSelectPharmacies}
                    /> : null}
            </Grid>
        </Grid>
    );
};
export default PharmacyView;
