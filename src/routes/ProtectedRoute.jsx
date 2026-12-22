import React, { Fragment } from "react";
import { Redirect } from "react-router-dom";

// La sesión vale solo si, además de la marca de "logueado", está guardado el usuario.
// Sin él (navegador con la marca vieja, datos borrados, otro equipo) las pantallas
// fallaban al leer localStorage "Usuario"; en ese caso se vuelve al inicio de sesión.
export const sesionValida = () => {
    try {
        const sesion = JSON.parse(localStorage.getItem("Usuario"));
        return !!(sesion && sesion.Usuario && sesion.Usuario._id);
    } catch (e) {
        return false;
    }
};

export const ProtectedRoute = ({ authData, children }) => {
    return (
        <div>
            {authData.isLogin && sesionValida() ? (
                <Fragment>{children}</Fragment>
            ) : (
                <Redirect to={"/login"} />
            )}
        </div>
    );
};
