public class Main{
    public static void main(String[] args)
    {

        Pack pack1 = new Pack("Uber", 150.00);
        Pack pack2 = new Pack("Lalamove", 50.00);
        Pack pack3 = new Pack("Ifood", 30.00);
        Pack pack4 = new Pack("99", 25.00);
        Shift shift1 = new Shift(34526.8, pack1, 34577.5);
        Shift shift2 = new Shift(34577.5, pack2, 34610.2);

        shift1.add(pack2);
        shift1.add(pack4);
        shift2.add(pack3);
        pack2.setTotal(33.55);

        //System.out.println(shift1.getApps());

        System.out.println(shift1.toString());
        System.out.println(shift2.toString());
        /*
        //TODO:

            input {
            ok    apps utilizados, String
            ok    valores em reais, R$ double
            ok    km de inicio, double km
            ok    km de termino, double km
                gasolina, R$ double <opcional>
                preco, R$ double <opcional>
            }
            output {
            ok    total em R$, R$ double
            ok    total em km, double km
                total de horas, data h
                R$/km, R$ double /km
                R$/h, R$ double /h
                consumo, double km/l <opcional>
            }
        */
    }
}